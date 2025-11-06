import { BureauRecord, TradelineSnapshot, TradelineStatus, ScoreFactors } from './types';
import { EventBus } from './eventBus';
import { round2 } from './utils';

export class Bureau {
  private records = new Map<string, BureauRecord>();

  constructor(private bus: EventBus) {
    bus.subscribe(e => {
      if (e.type === "BureauReportReady") {
        this.applyReport(e.borrowerId, e.tradeline, e.scheduledMonth);
      }
    });
  }

  get(borrowerId: string): BureauRecord {
    if (!this.records.has(borrowerId)) {
      this.records.set(borrowerId, {
        borrowerId,
        score: 680,
        tradelines: [],
        lastUpdatedMonth: 0
      });
    }
    return this.records.get(borrowerId)!;
  }

  private computeScore(rec: BureauRecord): number {
    const factors = this.computeScoreWithFactors(rec);
    return factors.finalScore;
  }

  computeScoreWithFactors(rec: BureauRecord): ScoreFactors {
    // Toy score model:
    // Start at 700, subtract based on utilization & delinquency, add for age.
    let score = 700;
    let totalLimit = 0;
    let totalBalance = 0;
    let worst: TradelineStatus = "Current";
    let ageBonus = 0;

    for (const tl of rec.tradelines) {
      totalBalance += tl.principalCurrent;
      totalLimit += tl.creditLimit ?? tl.principalOriginal;

      if (tl.status === "Defaulted") worst = "Defaulted";
      else if (tl.status === "Late60" && worst !== "Defaulted") worst = "Late60";
      else if (tl.status === "Late30" && !["Defaulted", "Late60"].includes(worst)) worst = "Late30";

      const age = Math.max(0, rec.lastUpdatedMonth - tl.openedAtMonth);
      ageBonus += Math.min(40, age * 0.5); // up to +40
    }

    const util = totalLimit > 0 ? totalBalance / totalLimit : 0;
    const utilizationPenalty = Math.min(120, util * 200);
    score -= utilizationPenalty;

    let delinquencyPenalty = 0;
    if (worst === "Late30") delinquencyPenalty = 40;
    if (worst === "Late60") delinquencyPenalty = 90;
    if (worst === "Defaulted") delinquencyPenalty = 180;
    score -= delinquencyPenalty;

    const cappedAgeBonus = Math.min(60, ageBonus);
    score += cappedAgeBonus;

    const finalScore = Math.max(300, Math.min(850, Math.round(score)));

    return {
      baseScore: 700,
      utilizationPenalty: round2(utilizationPenalty),
      delinquencyPenalty,
      ageBonus: round2(cappedAgeBonus),
      finalScore,
      utilization: round2(util),
      worstStatus: worst
    };
  }

  private applyReport(borrowerId: string, tradeline: TradelineSnapshot, month: number): void {
    const rec = this.get(borrowerId);
    // upsert tradeline by (lenderId + openedAtMonth)
    const idx = rec.tradelines.findIndex(
      t => t.lenderId === tradeline.lenderId && t.openedAtMonth === tradeline.openedAtMonth
    );

    if (idx >= 0) {
      rec.tradelines[idx] = tradeline;
    } else {
      rec.tradelines.push(tradeline);
    }

    rec.lastUpdatedMonth = month;
    rec.score = this.computeScore(rec);

    this.bus.schedule({
      type: "BureauUpdated",
      borrowerId,
      score: rec.score,
      month
    }, month);
  }
}
