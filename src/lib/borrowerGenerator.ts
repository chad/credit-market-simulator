import { BorrowerProfile } from './types';
import { PRNG } from './utils';

export type BorrowerTier = 'prime' | 'nearPrime' | 'subprime';

export interface BorrowerPersona {
  tier: BorrowerTier;
  typicalScore: number;
  incomeRange: [number, number];
  expenseRatio: [number, number]; // as % of income
  cashRange: [number, number];
  applicationRate: number; // probability of applying for credit per year
}

const PERSONAS: Record<BorrowerTier, BorrowerPersona> = {
  prime: {
    tier: 'prime',
    typicalScore: 760,
    incomeRange: [60000, 150000],
    expenseRatio: [0.5, 0.7],
    cashRange: [5000, 30000],
    applicationRate: 0.3, // 30% chance per year
  },
  nearPrime: {
    tier: 'nearPrime',
    typicalScore: 670,
    incomeRange: [35000, 70000],
    expenseRatio: [0.7, 0.85],
    cashRange: [1000, 8000],
    applicationRate: 0.5, // 50% chance per year
  },
  subprime: {
    tier: 'subprime',
    typicalScore: 600,
    incomeRange: [20000, 45000],
    expenseRatio: [0.85, 0.95],
    cashRange: [100, 3000],
    applicationRate: 0.7, // 70% chance per year
  },
};

export class BorrowerGenerator {
  private prng: PRNG;
  private nextId = 1;

  constructor(seed?: number) {
    this.prng = new PRNG(seed);
  }

  private randInRange(min: number, max: number): number {
    return min + this.prng.rand() * (max - min);
  }

  private generateName(): string {
    const firstNames = ['Alice', 'Bob', 'Charlie', 'Diana', 'Eve', 'Frank', 'Grace', 'Henry', 'Ivy', 'Jack'];
    const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'];

    const firstName = firstNames[Math.floor(this.prng.rand() * firstNames.length)];
    const lastName = lastNames[Math.floor(this.prng.rand() * lastNames.length)];

    return `${firstName} ${lastName}`;
  }

  generateBorrower(tier: BorrowerTier): BorrowerProfile {
    const persona = PERSONAS[tier];

    const annualIncome = this.randInRange(persona.incomeRange[0], persona.incomeRange[1]);
    const monthlyIncome = Math.round(annualIncome / 12);

    const expenseRatio = this.randInRange(persona.expenseRatio[0], persona.expenseRatio[1]);
    const monthlyExpenses = Math.round(monthlyIncome * expenseRatio);

    const cashOnHand = Math.round(this.randInRange(persona.cashRange[0], persona.cashRange[1]));

    return {
      id: `B${this.nextId++}`,
      name: this.generateName(),
      monthlyIncome,
      monthlyExpenses,
      cashOnHand,
    };
  }

  generatePopulation(
    primeCount: number,
    nearPrimeCount: number,
    subprimeCount: number
  ): BorrowerProfile[] {
    const population: BorrowerProfile[] = [];

    for (let i = 0; i < primeCount; i++) {
      population.push(this.generateBorrower('prime'));
    }

    for (let i = 0; i < nearPrimeCount; i++) {
      population.push(this.generateBorrower('nearPrime'));
    }

    for (let i = 0; i < subprimeCount; i++) {
      population.push(this.generateBorrower('subprime'));
    }

    return population;
  }

  shouldApplyForCredit(tier: BorrowerTier): boolean {
    const persona = PERSONAS[tier];
    // Convert annual rate to monthly probability
    const monthlyRate = persona.applicationRate / 12;
    return this.prng.rand() < monthlyRate;
  }

  getBorrowerTier(score: number): BorrowerTier {
    if (score >= 740) return 'prime';
    if (score >= 640) return 'nearPrime';
    return 'subprime';
  }

  getTypicalLoanAmount(tier: BorrowerTier): [number, number] {
    switch (tier) {
      case 'prime':
        return [10000, 30000];
      case 'nearPrime':
        return [5000, 15000];
      case 'subprime':
        return [2000, 8000];
    }
  }
}
