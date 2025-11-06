import { BorrowerProfile, Loan } from './types';
import { Bureau } from './bureau';

export interface MarketMetrics {
  month: number;

  // Borrower metrics
  totalBorrowers: number;
  averageScore: number;
  scoreDistribution: {
    excellent: number; // 800+
    veryGood: number; // 740-799
    good: number; // 670-739
    fair: number; // 580-669
    poor: number; // <580
  };

  // Loan metrics
  totalLoansOutstanding: number;
  totalPrincipalOutstanding: number;
  activeLoans: number;
  defaultedLoans: number;
  defaultRate: number;
  averageAPR: number;

  // Origination metrics
  loansOriginatedThisMonth: number;
  volumeOriginatedThisMonth: number;
  applicationsThisMonth: number;
  approvalRate: number;

  // Payment metrics
  paymentsThisMonth: number;
  paymentVolumeThisMonth: number;
  missedPaymentsThisMonth: number;
  delinquencyRate: number;
}

export class MarketStatsTracker {
  private history: MarketMetrics[] = [];
  private currentMonthStats: {
    loansOriginated: number;
    volumeOriginated: number;
    applications: number;
    approvals: number;
    payments: number;
    paymentVolume: number;
    missedPayments: number;
  } = {
    loansOriginated: 0,
    volumeOriginated: 0,
    applications: 0,
    approvals: 0,
    payments: 0,
    paymentVolume: 0,
    missedPayments: 0,
  };

  recordApplication(): void {
    this.currentMonthStats.applications++;
  }

  recordApproval(amount: number): void {
    this.currentMonthStats.approvals++;
    this.currentMonthStats.loansOriginated++;
    this.currentMonthStats.volumeOriginated += amount;
  }

  recordDenial(): void {
    // Application already counted
  }

  recordPayment(amount: number): void {
    this.currentMonthStats.payments++;
    this.currentMonthStats.paymentVolume += amount;
  }

  recordMissedPayment(): void {
    this.currentMonthStats.missedPayments++;
  }

  computeMetrics(
    month: number,
    borrowers: BorrowerProfile[],
    loans: Loan[],
    bureau: Bureau
  ): MarketMetrics {
    // Compute score distribution
    const distribution = {
      excellent: 0,
      veryGood: 0,
      good: 0,
      fair: 0,
      poor: 0,
    };

    let totalScore = 0;
    for (const b of borrowers) {
      const score = bureau.get(b.id).score;
      totalScore += score;

      if (score >= 800) distribution.excellent++;
      else if (score >= 740) distribution.veryGood++;
      else if (score >= 670) distribution.good++;
      else if (score >= 580) distribution.fair++;
      else distribution.poor++;
    }

    // Compute loan metrics
    const activeLoans = loans.filter(l => l.status === 'Active').length;
    const defaultedLoans = loans.filter(l => l.status === 'Defaulted').length;
    const totalPrincipal = loans
      .filter(l => l.status === 'Active')
      .reduce((sum, l) => sum + l.principalCurrent, 0);

    const totalAPR = loans
      .filter(l => l.status === 'Active')
      .reduce((sum, l) => sum + l.terms.apr, 0);
    const averageAPR = activeLoans > 0 ? totalAPR / activeLoans : 0;

    const defaultRate = loans.length > 0 ? defaultedLoans / loans.length : 0;

    // Compute delinquency rate (based on missed payments)
    const delinquencyRate = activeLoans > 0 ? this.currentMonthStats.missedPayments / activeLoans : 0;

    const approvalRate = this.currentMonthStats.applications > 0
      ? this.currentMonthStats.approvals / this.currentMonthStats.applications
      : 0;

    const metrics: MarketMetrics = {
      month,
      totalBorrowers: borrowers.length,
      averageScore: borrowers.length > 0 ? totalScore / borrowers.length : 680,
      scoreDistribution: distribution,
      totalLoansOutstanding: loans.length,
      totalPrincipalOutstanding: totalPrincipal,
      activeLoans,
      defaultedLoans,
      defaultRate,
      averageAPR,
      loansOriginatedThisMonth: this.currentMonthStats.loansOriginated,
      volumeOriginatedThisMonth: this.currentMonthStats.volumeOriginated,
      applicationsThisMonth: this.currentMonthStats.applications,
      approvalRate,
      paymentsThisMonth: this.currentMonthStats.payments,
      paymentVolumeThisMonth: this.currentMonthStats.paymentVolume,
      missedPaymentsThisMonth: this.currentMonthStats.missedPayments,
      delinquencyRate,
    };

    this.history.push(metrics);

    // Reset monthly stats
    this.currentMonthStats = {
      loansOriginated: 0,
      volumeOriginated: 0,
      applications: 0,
      approvals: 0,
      payments: 0,
      paymentVolume: 0,
      missedPayments: 0,
    };

    return metrics;
  }

  getHistory(limit?: number): MarketMetrics[] {
    if (limit) {
      return this.history.slice(-limit);
    }
    return [...this.history];
  }

  getLatest(): MarketMetrics | null {
    return this.history.length > 0 ? this.history[this.history.length - 1] : null;
  }

  clear(): void {
    this.history = [];
    this.currentMonthStats = {
      loansOriginated: 0,
      volumeOriginated: 0,
      applications: 0,
      approvals: 0,
      payments: 0,
      paymentVolume: 0,
      missedPayments: 0,
    };
  }
}
