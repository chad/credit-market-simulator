import { BorrowerProfile, Loan, LoanTerms, Money, OriginatorConfig, TradelineType } from './types';
import { EventBus } from './eventBus';
import { Regulator } from './regulator';
import { Bureau } from './bureau';
import { PRNG, round2 } from './utils';

export interface DecisionReason {
  approved: boolean;
  apr: number;
  reason: string;
  dti: number;
  score: number;
}

export class Originator {
  cfg: OriginatorConfig;
  private loans = new Map<string, Loan>();
  private prng = new PRNG();

  constructor(
    cfg: OriginatorConfig,
    private bus: EventBus,
    private regulator: Regulator,
    private bureau: Bureau
  ) {
    this.cfg = cfg;
  }

  // Simple underwriting using bureau + cash flow
  underwrite(
    b: BorrowerProfile,
    month: number,
    requested: Money,
    type: TradelineType
  ): { loan: Loan | null; decision: DecisionReason } {
    const rec = this.bureau.get(b.id);
    const score = rec.score;
    const dti = b.monthlyExpenses / Math.max(1, b.monthlyIncome);

    // Base APR by score bucket and loan type (2025 U.S. market rates)
    let baseAPR: number;

    if (type === 'Auto') {
      // Auto loans: 5-20% range
      if (score >= 760) baseAPR = 0.06;       // Super-prime: 6%
      else if (score >= 700) baseAPR = 0.08;  // Prime: 8%
      else if (score >= 640) baseAPR = 0.12;  // Near-prime: 12%
      else if (score >= 580) baseAPR = 0.16;  // Subprime: 16%
      else baseAPR = 0.20;                    // Deep subprime: 20%
    } else if (type === 'CreditCard') {
      // Credit cards: 18-36% range
      if (score >= 760) baseAPR = 0.19;       // Prime cards: 19%
      else if (score >= 700) baseAPR = 0.22;  // Standard cards: 22%
      else if (score >= 640) baseAPR = 0.27;  // Fair credit: 27%
      else if (score >= 580) baseAPR = 0.30;  // Subprime cards: 30%
      else baseAPR = 0.35;                    // High-risk cards: 35%
    } else {
      // Personal loans: 8-36% range
      if (score >= 760) baseAPR = 0.10;       // Prime personal: 10%
      else if (score >= 700) baseAPR = 0.15;  // Good credit: 15%
      else if (score >= 640) baseAPR = 0.22;  // Near-prime: 22%
      else if (score >= 580) baseAPR = 0.28;  // Subprime: 28%
      else baseAPR = 0.34;                    // Deep subprime: 34%
    }

    // Adjust for DTI (high debt-to-income adds 0-3% risk premium)
    const dtiPenalty = Math.max(0, (dti - 0.35)) * 0.06;
    const apr = Math.min(0.36, baseAPR + dtiPenalty); // Cap at 36% (legal limit in most states)

    // Simple affordability: max payment 20% income
    const maxMonthlyPay = b.monthlyIncome * 0.2;
    const term = type === "CreditCard" ? 36 : 24;
    const monthlyRate = apr / 12;
    const payment = monthlyRate === 0
      ? requested / term
      : requested * (monthlyRate / (1 - Math.pow(1 + monthlyRate, -term)));

    const approved = payment <= maxMonthlyPay;
    const loanId = `${this.cfg.id}_${Date.now()}_${Math.floor(this.prng.rand() * 1e6)}`;

    this.bus.schedule({
      type: "CreditDecisioned",
      borrowerId: b.id,
      originatorId: this.cfg.id,
      loanId,
      approved,
      apr,
      month
    }, month);

    this.regulator.log({
      type: "ECOA_NoticeLogged",
      borrowerId: b.id,
      originatorId: this.cfg.id,
      month
    });

    const decision: DecisionReason = {
      approved,
      apr,
      dti,
      score,
      reason: approved
        ? `Approved with ${(apr * 100).toFixed(1)}% APR based on credit score ${score}`
        : `Denied: Monthly payment ($${round2(payment)}) exceeds 20% of income ($${round2(maxMonthlyPay)})`
    };

    if (!approved) {
      this.regulator.log({
        type: "FCRA_AdverseActionLogged",
        borrowerId: b.id,
        originatorId: this.cfg.id,
        reason: "Insufficient affordability (DTI/payment cap).",
        month
      });
      return { loan: null, decision };
    }

    this.regulator.log({
      type: "TILA_DisclosureProvided",
      borrowerId: b.id,
      originatorId: this.cfg.id,
      apr,
      month
    });

    const terms: LoanTerms = {
      apr,
      termMonths: term,
      originationFeePct: 0.04, // 4% fee
      type
    };

    const loan: Loan = {
      id: `${this.cfg.id}_${Math.floor(this.prng.rand() * 1e9)}`,
      borrowerId: b.id,
      originatorId: this.cfg.id,
      terms,
      principalOriginal: requested,
      principalCurrent: requested,
      monthlyPayment: round2(payment),
      status: "Active",
      openedAtMonth: month
    };

    this.loans.set(loan.id, loan);

    // Disburse funds (net of origination fee)
    const fee = round2(requested * terms.originationFeePct);
    this.bus.schedule({
      type: "FundsDisbursed",
      loanId: loan.id,
      amount: round2(requested - fee),
      feesTaken: fee,
      month
    }, month);

    return { loan, decision };
  }

  getLoan(id: string): Loan | undefined {
    return this.loans.get(id);
  }

  allLoans(): Loan[] {
    return [...this.loans.values()];
  }
}
