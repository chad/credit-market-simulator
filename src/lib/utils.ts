// Utility functions

export const round2 = (n: number): number => Math.round(n * 100) / 100;

// Deterministic PRNG for repeatable sims
export class PRNG {
  private s: number;

  constructor(seed: number = 42) {
    this.s = seed;
  }

  rand(): number {
    // xorshift-ish
    let x = this.s ^= this.s << 13;
    x ^= x >> 17;
    x ^= x << 5;
    this.s = x;
    return Math.abs(x % 10000) / 10000;
  }

  reset(seed: number = 42): void {
    this.s = seed;
  }
}

// Format money for display
export const formatMoney = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

// Format percentage
export const formatPercent = (rate: number): string => {
  return `${(rate * 100).toFixed(1)}%`;
};

// Get color for credit score
export const getScoreColor = (score: number): string => {
  if (score >= 740) return '#22c55e'; // green
  if (score >= 670) return '#eab308'; // yellow
  if (score >= 580) return '#f97316'; // orange
  return '#ef4444'; // red
};

// Get credit score tier name
export const getScoreTier = (score: number): string => {
  if (score >= 800) return 'Exceptional';
  if (score >= 740) return 'Very Good';
  if (score >= 670) return 'Good';
  if (score >= 580) return 'Fair';
  return 'Poor';
};
