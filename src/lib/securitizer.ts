import { Security, Investor, InvestorPosition, Money, Loan } from './types';
import { EventBus } from './eventBus';
import { round2 } from './utils';

export type TrancheTier = 'Senior' | 'Mezzanine' | 'Junior';

export interface Tranche {
  tier: TrancheTier;
  allocation: number; // % of total capital
  targetYield: number; // APR
  priority: number; // 1 = first paid, 3 = last paid
}

export const STANDARD_TRANCHES: Tranche[] = [
  { tier: 'Senior', allocation: 0.70, targetYield: 0.06, priority: 1 },     // 70%, 6% APR, paid first (AAA-rated)
  { tier: 'Mezzanine', allocation: 0.20, targetYield: 0.10, priority: 2 }, // 20%, 10% APR, paid second (BBB-rated)
  { tier: 'Junior', allocation: 0.10, targetYield: 0.18, priority: 3 },    // 10%, 18% APR, paid last (unrated/equity)
];

export interface SecuritizationMetrics {
  securityId: string;
  name: string;
  creationMonth: number;
  totalLoans: number;
  originalPrincipal: number;
  currentPrincipal: number;
  status: 'Active' | 'Matured';
  monthlyPaymentReceived: number;
  monthlyInterestDistributed: number;
  monthlyPrincipalDistributed: number;
  cumulativeDefaults: number;
  currentYield: number;
}

export class Securitizer {
  private securities = new Map<string, Security>();
  private securityLoans = new Map<string, Set<string>>(); // securityId -> loan IDs
  private securityPayments = new Map<string, { interest: Money; principal: Money }>();
  private securityDefaults = new Map<string, number>();
  private securityIdCounter = 1;

  constructor(private bus: EventBus) {}

  createSecurity(
    name: string,
    loans: Loan[],
    couponAPR: number,
    servicerId: string,
    month: number
  ): Security {
    const poolPrincipal = round2(loans.reduce((sum, l) => sum + Math.max(0, l.principalCurrent), 0));

    const securityId = `SEC_${this.securityIdCounter++}`;

    const sec: Security = {
      id: securityId,
      name,
      collateralLoanIds: loans.map(l => l.id),
      couponAPR,
      servicerId,
      creationMonth: month,
      status: 'Active',
      poolPrincipalCurrent: poolPrincipal,
    };

    this.securities.set(securityId, sec);
    this.securityLoans.set(securityId, new Set(loans.map(l => l.id)));
    this.securityPayments.set(securityId, { interest: 0, principal: 0 });
    this.securityDefaults.set(securityId, 0);

    this.bus.schedule({
      type: 'LoansSecuritized',
      securityId,
      loanIds: sec.collateralLoanIds,
      couponAPR,
      month
    }, month);

    return sec;
  }

  recordPayment(loanId: string, interest: Money, principal: Money): void {
    // Find which security contains this loan
    for (const [secId, loanSet] of this.securityLoans) {
      if (loanSet.has(loanId)) {
        const payments = this.securityPayments.get(secId)!;
        payments.interest = round2(payments.interest + interest);
        payments.principal = round2(payments.principal + principal);
        break;
      }
    }
  }

  recordDefault(loanId: string, amount: Money): void {
    for (const [secId, loanSet] of this.securityLoans) {
      if (loanSet.has(loanId)) {
        const defaults = this.securityDefaults.get(secId) || 0;
        this.securityDefaults.set(secId, round2(defaults + amount));
        break;
      }
    }
  }

  distribute(
    securityId: string,
    investors: Investor[],
    collectedInterest: Money,
    collectedPrincipal: Money,
    month: number,
    servicingFeeRate: number = 0.005
  ): void {
    const sec = this.securities.get(securityId);
    if (!sec || sec.status !== 'Active') return;

    // Apply servicing fee
    const servicingFee = collectedInterest * (servicingFeeRate / 12);
    const netInterest = round2(collectedInterest - servicingFee);

    // Get all investors in this security, sorted by priority
    const positions = this.getInvestorPositions(securityId, investors)
      .sort((a, b) => (a.tranche?.priority || 999) - (b.tranche?.priority || 999));

    const totalInvested = positions.reduce((sum, p) => sum + p.position.invested, 0);
    if (totalInvested <= 0) return;

    // Payment waterfall: Senior gets paid first, then Mezzanine, then Junior
    let remainingInterest = netInterest;
    let remainingPrincipal = collectedPrincipal;

    for (const { investor, position } of positions) {
      if (remainingInterest <= 0 && remainingPrincipal <= 0) break;

      const share = position.invested / totalInvested;

      // Interest payment (pro-rata within tranche, but waterfall between tranches)
      const interestDue = round2(netInterest * share);
      const interestPaid = Math.min(interestDue, remainingInterest);

      // Principal return (pro-rata)
      const principalDue = round2(collectedPrincipal * share);
      const principalPaid = Math.min(principalDue, remainingPrincipal);

      position.accruedInterest = round2(position.accruedInterest + interestPaid);
      investor.cash = round2(investor.cash + interestPaid + principalPaid);

      remainingInterest = round2(remainingInterest - interestPaid);
      remainingPrincipal = round2(remainingPrincipal - principalPaid);

      this.bus.schedule({
        type: 'SecurityDistribution',
        securityId,
        investorId: investor.id,
        interest: interestPaid,
        principal: principalPaid,
        month
      }, month);
    }

    sec.poolPrincipalCurrent = round2(Math.max(0, sec.poolPrincipalCurrent - collectedPrincipal));

    if (sec.poolPrincipalCurrent <= 0) {
      sec.status = 'Matured';
    }
  }

  private getInvestorPositions(
    securityId: string,
    investors: Investor[]
  ): Array<{ investor: Investor; position: InvestorPosition; tranche: Tranche | null }> {
    const result: Array<{ investor: Investor; position: InvestorPosition; tranche: Tranche | null }> = [];

    for (const investor of investors) {
      for (const pos of investor.positions) {
        if (pos.securityId === securityId) {
          // Determine tranche based on investor type
          const tranche = this.getInvestorTranche(investor);
          result.push({ investor, position: pos, tranche });
        }
      }
    }

    return result;
  }

  private getInvestorTranche(investor: Investor): Tranche | null {
    // Map investor type to tranche preference
    // This is encoded in the investor ID for simplicity
    if (investor.id.includes('PENSION') || investor.id.includes('INSURANCE')) {
      return STANDARD_TRANCHES[0]; // Senior - conservative
    } else if (investor.id.includes('HEDGE')) {
      return STANDARD_TRANCHES[2]; // Junior - aggressive
    } else {
      return STANDARD_TRANCHES[1]; // Mezzanine - moderate
    }
  }

  processMonth(investors: Investor[], month: number): void {
    for (const [secId, payments] of this.securityPayments) {
      if (payments.interest > 0 || payments.principal > 0) {
        this.distribute(secId, investors, payments.interest, payments.principal, month);

        // Reset monthly payments
        payments.interest = 0;
        payments.principal = 0;
      }
    }
  }

  getSecurities(): Security[] {
    return Array.from(this.securities.values());
  }

  getSecurityMetrics(securityId: string): SecuritizationMetrics | null {
    const sec = this.securities.get(securityId);
    if (!sec) return null;

    const payments = this.securityPayments.get(securityId)!;
    const defaults = this.securityDefaults.get(securityId) || 0;

    const currentYield = sec.poolPrincipalCurrent > 0
      ? (payments.interest / sec.poolPrincipalCurrent) * 12
      : 0;

    return {
      securityId: sec.id,
      name: sec.name,
      creationMonth: sec.creationMonth,
      totalLoans: sec.collateralLoanIds.length,
      originalPrincipal: sec.poolPrincipalCurrent, // At creation
      currentPrincipal: sec.poolPrincipalCurrent,
      status: sec.status,
      monthlyPaymentReceived: payments.interest + payments.principal,
      monthlyInterestDistributed: payments.interest,
      monthlyPrincipalDistributed: payments.principal,
      cumulativeDefaults: defaults,
      currentYield,
    };
  }

  clear(): void {
    this.securities.clear();
    this.securityLoans.clear();
    this.securityPayments.clear();
    this.securityDefaults.clear();
    this.securityIdCounter = 1;
  }
}
