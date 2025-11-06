import { BorrowerProfile, DomainEvent, Money, TradelineType } from './types';
import { EventBus } from './eventBus';
import { Regulator } from './regulator';
import { Bureau } from './bureau';
import { Originator, DecisionReason } from './originator';
import { Servicer } from './servicer';
import { round2 } from './utils';

export interface SimulationState {
  month: number;
  borrowers: BorrowerProfile[];
  score: number;
  recentEvents: DomainEvent[];
}

export class MarketSim {
  private month = 0;
  private bus = new EventBus();
  private regulator = new Regulator();
  private bureau = new Bureau(this.bus);
  private borrowers = new Map<string, BorrowerProfile>();
  private originator: Originator;
  private servicer: Servicer | null = null;
  private stateListeners: ((state: SimulationState) => void)[] = [];

  constructor() {
    this.originator = new Originator(
      {
        id: "LENDR1",
        name: "Lendr Bank",
        targetROA: 0.03,
        servicingPartnerId: "SERV1"
      },
      this.bus,
      this.regulator,
      this.bureau
    );
  }

  onStateChange(listener: (state: SimulationState) => void): void {
    this.stateListeners.push(listener);
  }

  private notifyStateChange(): void {
    const state = this.getState();
    for (const listener of this.stateListeners) {
      listener(state);
    }
  }

  addBorrower(b: BorrowerProfile): void {
    this.borrowers.set(b.id, b);
    this.notifyStateChange();
  }

  getBorrower(id: string): BorrowerProfile | undefined {
    return this.borrowers.get(id);
  }

  applyAndFund(
    borrowerId: string,
    amount: Money,
    type: TradelineType
  ): { loanId: string | null; decision: DecisionReason } {
    const b = this.borrowers.get(borrowerId);
    if (!b) {
      throw new Error(`Borrower ${borrowerId} not found`);
    }

    this.bus.schedule({
      type: "CreditApplied",
      borrowerId: b.id,
      month: this.month
    }, this.month);

    const { loan, decision } = this.originator.underwrite(b, this.month, amount, type);

    if (!loan) {
      this.notifyStateChange();
      return { loanId: null, decision };
    }

    // Borrower receives net proceeds immediately
    const fee = round2(amount * loan.terms.originationFeePct);
    b.cashOnHand = round2(b.cashOnHand + amount - fee);

    // Attach servicer if needed
    if (!this.servicer) {
      this.servicer = new Servicer(
        {
          id: "SERV1",
          name: "Acme Servicing",
          annualServicingFeePct: 0.005,
          daysToReportToBureau: 35
        },
        this.bus,
        this.bureau,
        this.originator
      );
    } else {
      this.servicer.attachLoans([loan]);
    }

    this.notifyStateChange();
    return { loanId: loan.id, decision };
  }

  stepMonth(): void {
    this.month += 1;

    // Borrower incomes/expenses accrue
    for (const b of this.borrowers.values()) {
      // Add income first
      b.cashOnHand = round2(b.cashOnHand + b.monthlyIncome);

      // Deduct expenses, but can't go below $0
      // In real life, if you don't have enough cash, you'd cut discretionary spending
      const affordableExpenses = Math.min(b.monthlyExpenses, b.cashOnHand);
      b.cashOnHand = round2(b.cashOnHand - affordableExpenses);

      // Keep cash at $0 minimum (can't have negative cash without overdraft)
      b.cashOnHand = Math.max(0, b.cashOnHand);
    }

    // Servicing cycle
    if (this.servicer) {
      this.servicer.processMonth(this.borrowers, this.month);
    }

    // Deliver scheduled events (bureau updates, etc.)
    this.bus.tick(this.month);

    this.notifyStateChange();
  }

  getState(): SimulationState {
    const borrower = this.borrowers.values().next().value as BorrowerProfile | undefined;
    const score = borrower ? this.bureau.get(borrower.id).score : 680;

    return {
      month: this.month,
      borrowers: Array.from(this.borrowers.values()),
      score,
      recentEvents: this.bus.getHistory(10)
    };
  }

  getBureauRecord(borrowerId: string) {
    return this.bureau.get(borrowerId);
  }

  getScoreFactors(borrowerId: string) {
    const rec = this.bureau.get(borrowerId);
    return this.bureau.computeScoreWithFactors(rec);
  }

  getAllLoans() {
    return this.originator.allLoans();
  }

  reset(): void {
    this.month = 0;
    this.bus = new EventBus();
    this.regulator = new Regulator();
    this.bureau = new Bureau(this.bus);
    this.borrowers.clear();
    this.originator = new Originator(
      {
        id: "LENDR1",
        name: "Lendr Bank",
        targetROA: 0.03,
        servicingPartnerId: "SERV1"
      },
      this.bus,
      this.regulator,
      this.bureau
    );
    this.servicer = null;
    this.notifyStateChange();
  }
}
