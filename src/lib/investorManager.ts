import { Investor, Money, Security } from './types';
import { round2 } from './utils';

export type InvestorType = 'PensionFund' | 'HedgeFund' | 'InsuranceCompany' | 'Bank' | 'MutualFund';

export interface InvestorStrategy {
  type: InvestorType;
  riskAppetite: 'Low' | 'Medium' | 'High';
  targetReturn: number; // APR
  capitalToInvest: number;
  description: string;
}

export const INVESTOR_STRATEGIES: Record<InvestorType, InvestorStrategy> = {
  PensionFund: {
    type: 'PensionFund',
    riskAppetite: 'Low',
    targetReturn: 0.05, // 5% - conservative
    capitalToInvest: 500000,
    description: 'Seeks stable, predictable returns for retirees. Prefers AAA-rated senior tranches.',
  },
  InsuranceCompany: {
    type: 'InsuranceCompany',
    riskAppetite: 'Low',
    targetReturn: 0.06, // 6% - conservative
    capitalToInvest: 400000,
    description: 'Needs reliable income to pay claims. Focuses on investment-grade securities.',
  },
  Bank: {
    type: 'Bank',
    riskAppetite: 'Medium',
    targetReturn: 0.08, // 8% - moderate
    capitalToInvest: 300000,
    description: 'Balances regulatory capital requirements with returns. Mixed tranche exposure.',
  },
  MutualFund: {
    type: 'MutualFund',
    riskAppetite: 'Medium',
    targetReturn: 0.10, // 10% - moderate
    capitalToInvest: 250000,
    description: 'Seeks growth for investors. Willing to take moderate credit risk.',
  },
  HedgeFund: {
    type: 'HedgeFund',
    riskAppetite: 'High',
    targetReturn: 0.18, // 18% - aggressive
    capitalToInvest: 200000,
    description: 'Pursues high returns through higher risk. Targets junior tranches and equity positions.',
  },
};

export interface InvestorMetrics {
  id: string;
  name: string;
  type: InvestorType;
  totalCapital: number;
  deployedCapital: number;
  availableCash: number;
  positions: number;
  totalReturns: number;
  currentYield: number;
  targetReturn: number;
  riskAppetite: string;
}

export class InvestorManager {
  private investors: Investor[] = [];
  private investorIdCounter = 1;

  constructor() {
    this.initializeInvestors();
  }

  private initializeInvestors(): void {
    // Create one investor of each type
    for (const [type, strategy] of Object.entries(INVESTOR_STRATEGIES)) {
      const investor: Investor = {
        id: `INV_${type.toUpperCase()}_${this.investorIdCounter++}`,
        name: this.getInvestorName(type as InvestorType),
        costOfCapitalAPR: strategy.targetReturn,
        cash: strategy.capitalToInvest,
        positions: [],
      };
      this.investors.push(investor);
    }
  }

  private getInvestorName(type: InvestorType): string {
    const names: Record<InvestorType, string> = {
      PensionFund: 'State Pension Fund',
      InsuranceCompany: 'National Insurance Co.',
      Bank: 'Regional Bank',
      MutualFund: 'Growth Mutual Fund',
      HedgeFund: 'Alpha Hedge Fund',
    };
    return names[type];
  }

  getInvestors(): Investor[] {
    return this.investors;
  }

  subscribe(investorId: string, security: Security, amount: Money): boolean {
    const investor = this.investors.find(i => i.id === investorId);
    if (!investor || investor.cash < amount) return false;

    investor.cash = round2(investor.cash - amount);

    const existingPos = investor.positions.find(p => p.securityId === security.id);
    if (existingPos) {
      existingPos.invested = round2(existingPos.invested + amount);
    } else {
      investor.positions.push({
        investorId: investor.id,
        securityId: security.id,
        invested: amount,
        accruedInterest: 0,
      });
    }

    return true;
  }

  autoAllocate(security: Security): void {
    // Auto-allocate capital to new securities based on investor strategies
    const totalPrincipal = security.poolPrincipalCurrent;

    for (const investor of this.investors) {
      const strategy = this.getInvestorStrategy(investor);
      if (!strategy) continue;

      // Determine allocation based on risk appetite
      let allocationPct = 0;
      switch (strategy.riskAppetite) {
        case 'Low':
          allocationPct = 0.30; // 30% of available cash
          break;
        case 'Medium':
          allocationPct = 0.50; // 50% of available cash
          break;
        case 'High':
          allocationPct = 0.70; // 70% of available cash
          break;
      }

      // Only invest if returns are attractive
      const expectedReturn = security.couponAPR;
      if (expectedReturn >= strategy.targetReturn * 0.8) { // Within 80% of target
        const amountToInvest = Math.min(
          round2(investor.cash * allocationPct),
          round2(totalPrincipal * 0.3) // Don't take more than 30% of any security
        );

        if (amountToInvest >= 10000) { // Minimum investment
          this.subscribe(investor.id, security, amountToInvest);
        }
      }
    }
  }

  private getInvestorStrategy(investor: Investor): InvestorStrategy | null {
    for (const [type, strategy] of Object.entries(INVESTOR_STRATEGIES)) {
      if (investor.id.includes(type.toUpperCase())) {
        return strategy;
      }
    }
    return null;
  }

  getMetrics(): InvestorMetrics[] {
    return this.investors.map(investor => {
      const strategy = this.getInvestorStrategy(investor);
      const deployedCapital = investor.positions.reduce((sum, p) => sum + p.invested, 0);
      const totalReturns = investor.positions.reduce((sum, p) => sum + p.accruedInterest, 0);
      const originalCapital = strategy ? strategy.capitalToInvest : 0;
      const currentYield = deployedCapital > 0 ? (totalReturns / deployedCapital) * 12 : 0;

      return {
        id: investor.id,
        name: investor.name,
        type: (strategy?.type || 'Bank') as InvestorType,
        totalCapital: originalCapital,
        deployedCapital,
        availableCash: investor.cash,
        positions: investor.positions.length,
        totalReturns,
        currentYield,
        targetReturn: investor.costOfCapitalAPR,
        riskAppetite: strategy?.riskAppetite || 'Medium',
      };
    });
  }

  getInvestorType(investor: Investor): InvestorType {
    if (investor.id.includes('PENSION')) return 'PensionFund';
    if (investor.id.includes('INSURANCE')) return 'InsuranceCompany';
    if (investor.id.includes('HEDGE')) return 'HedgeFund';
    if (investor.id.includes('BANK')) return 'Bank';
    return 'MutualFund';
  }

  clear(): void {
    this.investors = [];
    this.investorIdCounter = 1;
    this.initializeInvestors();
  }
}
