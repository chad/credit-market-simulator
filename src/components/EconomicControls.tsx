import { EconomicConditions } from '../lib/economicConditions';
import { formatPercent } from '../lib/utils';

interface EconomicControlsProps {
  conditions: EconomicConditions;
  onTriggerRecession: () => void;
  onTriggerBoom: () => void;
  onNormalize: () => void;
}

export function EconomicControls({
  conditions,
  onTriggerRecession,
  onTriggerBoom,
  onNormalize,
}: EconomicControlsProps) {
  const getSentimentColor = () => {
    switch (conditions.sentiment) {
      case 'boom':
        return '#22c55e';
      case 'recession':
        return '#ef4444';
      default:
        return '#3b82f6';
    }
  };

  const getSentimentLabel = () => {
    switch (conditions.sentiment) {
      case 'boom':
        return '📈 Boom';
      case 'recession':
        return '📉 Recession';
      default:
        return '➡️ Normal';
    }
  };

  return (
    <div>
      <div
        style={{
          padding: '1rem',
          background: getSentimentColor() + '15',
          border: `2px solid ${getSentimentColor()}`,
          borderRadius: '8px',
          marginBottom: '1rem',
        }}
      >
        <div style={{ fontSize: '1.2rem', fontWeight: 600, color: getSentimentColor(), marginBottom: '0.5rem' }}>
          {getSentimentLabel()}
        </div>
        <div className="stats-grid">
          <div className="stat-item" style={{ background: 'white' }}>
            <div className="stat-label">Unemployment</div>
            <div className="stat-value" style={{ color: conditions.unemploymentRate > 0.06 ? '#ef4444' : '#22c55e' }}>
              {formatPercent(conditions.unemploymentRate)}
            </div>
          </div>
          <div className="stat-item" style={{ background: 'white' }}>
            <div className="stat-label">GDP Growth</div>
            <div className="stat-value" style={{ color: conditions.gdpGrowth < 0 ? '#ef4444' : '#22c55e' }}>
              {formatPercent(conditions.gdpGrowth)}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <button
          className="btn btn-primary"
          onClick={onTriggerRecession}
          disabled={conditions.sentiment === 'recession'}
        >
          📉 Trigger Recession
        </button>

        <button
          className="btn btn-primary"
          onClick={onTriggerBoom}
          disabled={conditions.sentiment === 'boom'}
        >
          📈 Trigger Boom
        </button>

        <button
          className="btn btn-secondary"
          onClick={onNormalize}
          disabled={conditions.sentiment === 'normal'}
        >
          ➡️ Normalize
        </button>
      </div>

      <div style={{ marginTop: '1rem', padding: '1rem', background: '#f0f9ff', borderRadius: '8px' }}>
        <h4 style={{ marginBottom: '0.5rem', color: '#0369a1' }}>Economic Impacts</h4>
        <ul style={{ marginLeft: '1.5rem', fontSize: '0.9rem', color: '#075985' }}>
          <li><strong>Recession</strong>: Borrower incomes drop 15%, unemployment rises, more defaults</li>
          <li><strong>Boom</strong>: Borrower incomes increase 10%, unemployment falls, fewer defaults</li>
          <li><strong>Normal</strong>: Stable economic conditions</li>
        </ul>
      </div>
    </div>
  );
}
