import { MarketSim } from '../lib/marketSim';
import { getScoreColor, getScoreTier } from '../lib/utils';

interface ScoreDisplayProps {
  score: number;
  borrowerId: string;
  sim: MarketSim;
}

export function ScoreDisplay({ score, borrowerId, sim }: ScoreDisplayProps) {
  const factors = sim.getScoreFactors(borrowerId);

  return (
    <div className="score-display">
      <div className="score-number" style={{ color: getScoreColor(score) }}>
        {score}
      </div>
      <div className="score-tier">{getScoreTier(score)}</div>
      <div className="score-range">Range: 300-850</div>

      <div className="score-factors" style={{ marginTop: '2rem', textAlign: 'left' }}>
        <h3>Score Breakdown</h3>

        <div className="factor-item">
          <span className="factor-label">Base Score</span>
          <span className="factor-value">{factors.baseScore}</span>
        </div>

        {factors.utilizationPenalty > 0 && (
          <div className="factor-item">
            <span className="factor-label">
              Utilization Penalty ({(factors.utilization * 100).toFixed(1)}% used)
            </span>
            <span className="factor-value negative">-{factors.utilizationPenalty}</span>
          </div>
        )}

        {factors.delinquencyPenalty > 0 && (
          <div className="factor-item">
            <span className="factor-label">
              Payment History ({factors.worstStatus})
            </span>
            <span className="factor-value negative">-{factors.delinquencyPenalty}</span>
          </div>
        )}

        {factors.ageBonus > 0 && (
          <div className="factor-item">
            <span className="factor-label">Credit Age Bonus</span>
            <span className="factor-value positive">+{factors.ageBonus}</span>
          </div>
        )}
      </div>
    </div>
  );
}
