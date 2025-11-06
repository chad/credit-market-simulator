export type EconomicSentiment = 'boom' | 'normal' | 'recession';

export interface EconomicConditions {
  month: number;
  baseInterestRate: number; // Fed funds rate
  unemploymentRate: number;
  gdpGrowth: number; // annual %
  sentiment: EconomicSentiment;
}

export class EconomicEnvironment {
  private conditions: EconomicConditions;

  constructor() {
    this.conditions = {
      month: 0,
      baseInterestRate: 0.05, // 5%
      unemploymentRate: 0.04, // 4%
      gdpGrowth: 0.025, // 2.5%
      sentiment: 'normal',
    };
  }

  getConditions(): EconomicConditions {
    return { ...this.conditions };
  }

  step(month: number): void {
    this.conditions.month = month;
    // Conditions evolve slowly over time
    // In a real implementation, these would be more sophisticated
  }

  triggerRecession(): void {
    this.conditions.sentiment = 'recession';
    this.conditions.unemploymentRate = 0.08; // 8%
    this.conditions.gdpGrowth = -0.02; // -2%
  }

  triggerBoom(): void {
    this.conditions.sentiment = 'boom';
    this.conditions.unemploymentRate = 0.03; // 3%
    this.conditions.gdpGrowth = 0.04; // 4%
  }

  normalize(): void {
    this.conditions.sentiment = 'normal';
    this.conditions.unemploymentRate = 0.04;
    this.conditions.gdpGrowth = 0.025;
  }

  setInterestRate(rate: number): void {
    this.conditions.baseInterestRate = Math.max(0, Math.min(0.20, rate));
  }

  // Get income shock factor based on economy
  getIncomeMultiplier(): number {
    switch (this.conditions.sentiment) {
      case 'boom':
        return 1.1; // 10% income boost
      case 'recession':
        return 0.85; // 15% income reduction
      default:
        return 1.0;
    }
  }

  // Get probability of job loss
  getJobLossProbability(): number {
    return this.conditions.unemploymentRate / 12; // Monthly probability
  }

  // Get APR adjustment based on base rate
  getRateAdjustment(): number {
    // Spread above base rate
    return this.conditions.baseInterestRate;
  }
}
