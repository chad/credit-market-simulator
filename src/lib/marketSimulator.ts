import { BorrowerProfile, TradelineType, OriginatorConfig, Loan } from './types';
import { EventBus } from './eventBus';
import { Regulator } from './regulator';
import { Bureau } from './bureau';
import { Originator } from './originator';
import { Servicer } from './servicer';
import { BorrowerGenerator, BorrowerTier } from './borrowerGenerator';
import { EconomicEnvironment } from './economicConditions';
import { MarketStatsTracker, MarketMetrics } from './marketStats';
import { Securitizer, SecuritizationMetrics } from './securitizer';
import { InvestorManager, InvestorMetrics } from './investorManager';
import { round2, PRNG } from './utils';

export interface OriginatorMetrics {
  id: string;
  name: string;
  loansOriginated: number;
  volumeOriginated: number;
  applications: number;
  approvals: number;
  denials: number;
  approvalRate: number;
  averageAPR: number;
  defaultRate: number;
  activeLoans: number;
}

export interface MarketSimulatorState {
  month: number;
  borrowerCount: number;
  marketMetrics: MarketMetrics | null;
  originatorMetrics: OriginatorMetrics[];
  economicConditions: ReturnType<EconomicEnvironment['getConditions']>;
  securities: SecuritizationMetrics[];
  investors: InvestorMetrics[];
  securitizationEnabled: boolean;
}

export class MarketSimulator {
  private month = 0;
  private bus = new EventBus();
  private regulator = new Regulator();
  private bureau = new Bureau(this.bus);
  private borrowers = new Map<string, BorrowerProfile>();
  private originators = new Map<string, Originator>();
  private servicers = new Map<string, Servicer>();
  private borrowerGenerator: BorrowerGenerator;
  private economy = new EconomicEnvironment();
  private statsTracker = new MarketStatsTracker();
  private securitizer = new Securitizer(this.bus);
  private investorManager = new InvestorManager();
  private prng = new PRNG(42);
  private securitizationEnabled = false;
  private monthsSinceLastSecuritization = 0;

  private stateListeners: ((state: MarketSimulatorState) => void)[] = [];

  // Track originator-specific metrics
  private originatorStats = new Map<string, {
    applications: number;
    approvals: number;
    denials: number;
    volumeOriginated: number;
  }>();

  constructor() {
    this.borrowerGenerator = new BorrowerGenerator(42);
    this.initializeOriginators();
    this.subscribeToEvents();
  }

  private subscribeToEvents(): void {
    // Track payments for securitization
    this.bus.subscribe(event => {
      if (event.type === 'PaymentPosted') {
        this.securitizer.recordPayment(event.loanId, event.interest, event.principal);
      } else if (event.type === 'DelinquencyUpdated' && event.status === 'Defaulted') {
        // Track defaults for securities
        const loan = this.getAllLoans().find(l => l.id === event.loanId);
        if (loan) {
          this.securitizer.recordDefault(loan.id, loan.principalCurrent);
        }
      }
    });
  }

  private initializeOriginators(): void {
    // Create multiple originators with different strategies
    const configs: OriginatorConfig[] = [
      {
        id: 'BIG_BANK',
        name: 'Big Bank',
        targetROA: 0.02, // Conservative, low ROA
        servicingPartnerId: 'SERV_BIG',
      },
      {
        id: 'ONLINE_LENDER',
        name: 'Online Lender',
        targetROA: 0.08, // Aggressive, high ROA
        servicingPartnerId: 'SERV_ONLINE',
      },
      {
        id: 'CREDIT_UNION',
        name: 'Credit Union',
        targetROA: 0.04, // Moderate
        servicingPartnerId: 'SERV_CU',
      },
    ];

    for (const config of configs) {
      const originator = new Originator(config, this.bus, this.regulator, this.bureau);
      this.originators.set(config.id, originator);

      this.originatorStats.set(config.id, {
        applications: 0,
        approvals: 0,
        denials: 0,
        volumeOriginated: 0,
      });
    }
  }

  onStateChange(listener: (state: MarketSimulatorState) => void): void {
    this.stateListeners.push(listener);
  }

  private notifyStateChange(): void {
    const state = this.getState();
    for (const listener of this.stateListeners) {
      listener(state);
    }
  }

  initializeMarket(primeCount: number, nearPrimeCount: number, subprimeCount: number): void {
    const population = this.borrowerGenerator.generatePopulation(
      primeCount,
      nearPrimeCount,
      subprimeCount
    );

    for (const borrower of population) {
      this.borrowers.set(borrower.id, borrower);
    }

    this.notifyStateChange();
  }

  private selectOriginator(borrowerTier: BorrowerTier): string {
    // Different originators target different segments
    switch (borrowerTier) {
      case 'prime':
        // Big Bank favors prime borrowers
        return this.prng.rand() < 0.6 ? 'BIG_BANK' : 'CREDIT_UNION';
      case 'nearPrime':
        // Mixed
        const r = this.prng.rand();
        if (r < 0.3) return 'BIG_BANK';
        if (r < 0.7) return 'CREDIT_UNION';
        return 'ONLINE_LENDER';
      case 'subprime':
        // Online lender takes more subprime
        return this.prng.rand() < 0.7 ? 'ONLINE_LENDER' : 'CREDIT_UNION';
    }
  }

  private generateCreditApplications(): void {
    for (const borrower of this.borrowers.values()) {
      const score = this.bureau.get(borrower.id).score;
      const tier = this.borrowerGenerator.getBorrowerTier(score);

      // Check if borrower should apply this month
      if (this.borrowerGenerator.shouldApplyForCredit(tier)) {
        // Determine loan amount
        const [minAmount, maxAmount] = this.borrowerGenerator.getTypicalLoanAmount(tier);
        const amount = Math.round(minAmount + this.prng.rand() * (maxAmount - minAmount));

        // Determine loan type
        const loanTypes: TradelineType[] = ['CreditCard', 'PersonalLoan', 'Auto'];
        const loanType = loanTypes[Math.floor(this.prng.rand() * loanTypes.length)];

        // Select originator
        const originatorId = this.selectOriginator(tier);
        const originator = this.originators.get(originatorId)!;
        const stats = this.originatorStats.get(originatorId)!;

        // Apply for loan
        this.statsTracker.recordApplication();
        stats.applications++;

        const { loan } = originator.underwrite(borrower, this.month, amount, loanType);

        if (loan) {
          // Approved
          stats.approvals++;
          stats.volumeOriginated += amount;
          this.statsTracker.recordApproval(amount);

          // Give borrower the money (minus fee)
          const fee = round2(amount * loan.terms.originationFeePct);
          borrower.cashOnHand = round2(borrower.cashOnHand + amount - fee);

          // Attach to servicer
          let servicer = this.servicers.get(originator.cfg.servicingPartnerId);
          if (!servicer) {
            servicer = new Servicer(
              {
                id: originator.cfg.servicingPartnerId,
                name: `Servicer for ${originator.cfg.name}`,
                annualServicingFeePct: 0.005,
                daysToReportToBureau: 35,
              },
              this.bus,
              this.bureau,
              originator
            );
            this.servicers.set(originator.cfg.servicingPartnerId, servicer);
          } else {
            servicer.attachLoans([loan]);
          }
        } else {
          // Denied
          stats.denials++;
        }
      }
    }
  }

  stepMonth(): void {
    this.month += 1;
    this.economy.step(this.month);

    const economicMultiplier = this.economy.getIncomeMultiplier();

    // Update borrower finances
    for (const b of this.borrowers.values()) {
      // Apply economic conditions to income
      const adjustedIncome = b.monthlyIncome * economicMultiplier;

      // Add income
      b.cashOnHand = round2(b.cashOnHand + adjustedIncome);

      // Deduct expenses (can't go negative)
      const affordableExpenses = Math.min(b.monthlyExpenses, b.cashOnHand);
      b.cashOnHand = round2(b.cashOnHand - affordableExpenses);
      b.cashOnHand = Math.max(0, b.cashOnHand);
    }

    // Generate new credit applications
    this.generateCreditApplications();

    // Process payments
    for (const servicer of this.servicers.values()) {
      servicer.processMonth(this.borrowers, this.month);
    }

    // Track payment/miss statistics
    // (This is simplified - in reality we'd track this in the servicer)
    const allLoans = Array.from(this.originators.values()).flatMap(o => o.allLoans());
    for (const loan of allLoans) {
      if (loan.status === 'Active') {
        const borrower = this.borrowers.get(loan.borrowerId);
        if (borrower && borrower.cashOnHand >= loan.monthlyPayment) {
          this.statsTracker.recordPayment(loan.monthlyPayment);
        } else {
          this.statsTracker.recordMissedPayment();
        }
      }
    }

    // Deliver scheduled events
    this.bus.tick(this.month);

    // Securitization cycle (if enabled)
    if (this.securitizationEnabled) {
      this.monthsSinceLastSecuritization++;

      // Every 6 months, package loans into securities
      if (this.monthsSinceLastSecuritization >= 6) {
        const eligibleLoans = this.getSecuritizableLoans();

        // Need at least 20 loans for a viable security
        if (eligibleLoans.length >= 20) {
          const avgAPR = eligibleLoans.reduce((sum, l) => sum + l.terms.apr, 0) / eligibleLoans.length;
          const couponAPR = avgAPR * 0.85; // Security pays 85% of avg loan APR (spread for servicing/risk)

          const security = this.securitizer.createSecurity(
            `Consumer ABS ${this.month}`,
            eligibleLoans,
            couponAPR,
            'SERV_BIG', // Use primary servicer
            this.month
          );

          // Auto-allocate investors to new security
          this.investorManager.autoAllocate(security);

          this.monthsSinceLastSecuritization = 0;
        }
      }

      // Process monthly distributions from securities to investors
      this.securitizer.processMonth(this.investorManager.getInvestors(), this.month);
    }

    // Compute market metrics
    this.statsTracker.computeMetrics(
      this.month,
      Array.from(this.borrowers.values()),
      allLoans,
      this.bureau
    );

    this.notifyStateChange();
  }

  getState(): MarketSimulatorState {
    const originatorMetrics: OriginatorMetrics[] = [];
    for (const [id, originator] of this.originators.entries()) {
      const stats = this.originatorStats.get(id)!;
      const loans = originator.allLoans();
      const activeLoans = loans.filter(l => l.status === 'Active');
      const defaultedLoans = loans.filter(l => l.status === 'Defaulted');

      const totalAPR = activeLoans.reduce((sum, l) => sum + l.terms.apr, 0);
      const averageAPR = activeLoans.length > 0 ? totalAPR / activeLoans.length : 0;

      const defaultRate = loans.length > 0 ? defaultedLoans.length / loans.length : 0;

      originatorMetrics.push({
        id: originator.cfg.id,
        name: originator.cfg.name,
        loansOriginated: stats.approvals,
        volumeOriginated: stats.volumeOriginated,
        applications: stats.applications,
        approvals: stats.approvals,
        denials: stats.denials,
        approvalRate: stats.applications > 0 ? stats.approvals / stats.applications : 0,
        averageAPR,
        defaultRate,
        activeLoans: activeLoans.length,
      });
    }

    return {
      month: this.month,
      borrowerCount: this.borrowers.size,
      marketMetrics: this.statsTracker.getLatest(),
      originatorMetrics,
      economicConditions: this.economy.getConditions(),
      securities: this.securitizer.getSecurities().map(s => this.securitizer.getSecurityMetrics(s.id)!),
      investors: this.investorManager.getMetrics(),
      securitizationEnabled: this.securitizationEnabled,
    };
  }

  getBorrowers(): BorrowerProfile[] {
    return Array.from(this.borrowers.values());
  }

  getBureau(): Bureau {
    return this.bureau;
  }

  getEventBus(): EventBus {
    return this.bus;
  }

  getAllLoans(): Loan[] {
    return Array.from(this.originators.values()).flatMap(o => o.allLoans());
  }

  getMarketHistory(limit?: number): MarketMetrics[] {
    return this.statsTracker.getHistory(limit);
  }

  // Economic controls
  triggerRecession(): void {
    this.economy.triggerRecession();
    this.notifyStateChange();
  }

  triggerBoom(): void {
    this.economy.triggerBoom();
    this.notifyStateChange();
  }

  normalizeEconomy(): void {
    this.economy.normalize();
    this.notifyStateChange();
  }

  setInterestRate(rate: number): void {
    this.economy.setInterestRate(rate);
    this.notifyStateChange();
  }

  // Securitization controls
  enableSecuritization(): void {
    this.securitizationEnabled = true;
    this.notifyStateChange();
  }

  disableSecuritization(): void {
    this.securitizationEnabled = false;
    this.notifyStateChange();
  }

  private getSecuritizableLoans(): Loan[] {
    // Get loans that are:
    // 1. Active
    // 2. At least 3 months old (seasoned)
    // 3. Not already in a security
    const allLoans = this.getAllLoans();
    const existingSecurities = this.securitizer.getSecurities();
    const securitizedLoanIds = new Set(
      existingSecurities.flatMap(s => s.collateralLoanIds)
    );

    return allLoans.filter(loan =>
      loan.status === 'Active' &&
      loan.openedAtMonth < this.month - 3 &&
      !securitizedLoanIds.has(loan.id)
    );
  }

  reset(): void {
    this.month = 0;
    this.bus = new EventBus();
    this.regulator = new Regulator();
    this.bureau = new Bureau(this.bus);
    this.borrowers.clear();
    this.originators.clear();
    this.servicers.clear();
    this.statsTracker.clear();
    this.economy = new EconomicEnvironment();
    this.borrowerGenerator = new BorrowerGenerator(42);
    this.prng = new PRNG(42);
    this.securitizer = new Securitizer(this.bus);
    this.investorManager = new InvestorManager();
    this.securitizationEnabled = false;
    this.monthsSinceLastSecuritization = 0;

    this.initializeOriginators();
    this.subscribeToEvents();
    this.notifyStateChange();
  }
}
