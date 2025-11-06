import { BorrowerProfile, Loan, ServicerConfig, TradelineSnapshot, TradelineStatus } from './types';
import { EventBus } from './eventBus';
import { Bureau } from './bureau';
import { Originator } from './originator';
import { PRNG, round2 } from './utils';

export class Servicer {
  private loans: Map<string, Loan>;
  private statuses = new Map<string, TradelineStatus>();
  private prng = new PRNG();

  constructor(
    private cfg: ServicerConfig,
    private bus: EventBus,
    _bureau: Bureau,
    originator: Originator
  ) {
    this.loans = new Map(originator.allLoans().map(l => [l.id, l]));
  }

  attachLoans(loans: Loan[]): void {
    for (const l of loans) {
      this.loans.set(l.id, l);
    }
  }

  processMonth(borrowers: Map<string, BorrowerProfile>, currentMonth: number): void {
    for (const loan of this.loans.values()) {
      if (loan.status !== "Active") continue;

      const b = borrowers.get(loan.borrowerId);
      if (!b) continue;

      // Simple default/late behavior: if cash < payment, go late and maybe default
      const payment = loan.monthlyPayment;
      const monthlyRate = loan.terms.apr / 12;
      const interest = round2(loan.principalCurrent * monthlyRate);
      let principalPaid = 0;

      if (b.cashOnHand >= payment) {
        // make payment
        b.cashOnHand = round2(b.cashOnHand - payment);
        principalPaid = round2(payment - interest);
        loan.principalCurrent = round2(Math.max(0, loan.principalCurrent - principalPaid));
        this.statuses.set(loan.id, "Current");

        this.bus.schedule({
          type: "PaymentPosted",
          loanId: loan.id,
          borrowerId: b.id,
          amount: payment,
          interest,
          principal: principalPaid,
          servicerId: this.cfg.id,
          month: currentMonth
        }, currentMonth);
      } else {
        // Late: escalate with probability
        const prev = this.statuses.get(loan.id) || "Current";
        let next: TradelineStatus;

        if (prev === "Current") next = "Late30";
        else if (prev === "Late30") next = "Late60";
        else next = "Defaulted";

        // Probability of escalating to next delinquency level
        // Higher chance if very cash-poor
        const escalationChance = b.cashOnHand < payment * 0.1 ? 0.8 : 0.5;
        const shouldEscalate = this.prng.rand() < escalationChance;

        const actuallyNext = shouldEscalate ? next : prev;

        this.statuses.set(loan.id, actuallyNext);

        if (actuallyNext === "Defaulted") {
          loan.status = "Defaulted";
        }

        this.bus.schedule({
          type: "DelinquencyUpdated",
          loanId: loan.id,
          status: this.statuses.get(loan.id)!,
          month: currentMonth
        }, currentMonth);
      }

      // Bureau reporting (eventually consistent)
      const tl: TradelineSnapshot = {
        lenderId: loan.originatorId,
        type: loan.terms.type,
        openedAtMonth: loan.openedAtMonth,
        creditLimit: loan.terms.type === "CreditCard" ? loan.principalOriginal : undefined,
        principalOriginal: loan.principalOriginal,
        principalCurrent: loan.principalCurrent,
        status: this.statuses.get(loan.id) || "Current"
      };

      const reportAt = currentMonth + Math.ceil(this.cfg.daysToReportToBureau / 30);
      this.bus.schedule({
        type: "BureauReportReady",
        borrowerId: loan.borrowerId,
        tradeline: tl,
        scheduledMonth: reportAt
      }, reportAt);

      if (loan.principalCurrent <= 0) {
        loan.status = "PaidOff";
        this.statuses.set(loan.id, "Closed");
      }
    }
  }
}
