import { MarketSim } from '../lib/marketSim';
import { formatMoney } from '../lib/utils';

interface TradelinesViewProps {
  borrowerId: string;
  sim: MarketSim;
}

export function TradelinesView({ borrowerId, sim }: TradelinesViewProps) {
  const record = sim.getBureauRecord(borrowerId);

  if (record.tradelines.length === 0) {
    return (
      <p style={{ color: '#666', fontStyle: 'italic' }}>
        No credit history yet. Apply for a loan to start building credit!
      </p>
    );
  }

  return (
    <div className="tradelines-list">
      {record.tradelines.map((tl, idx) => {
        const utilization = tl.creditLimit
          ? (tl.principalCurrent / tl.creditLimit) * 100
          : 0;

        return (
          <div key={idx} className={`tradeline-item status-${tl.status}`}>
            <div className="tradeline-header">
              <span className="tradeline-type">
                {tl.type === 'CreditCard' ? 'Credit Card' : tl.type}
              </span>
              <span className={`tradeline-status ${tl.status}`}>{tl.status}</span>
            </div>

            <div className="tradeline-details">
              <div>
                <strong>Balance:</strong> {formatMoney(tl.principalCurrent)}
              </div>
              <div>
                <strong>Original:</strong> {formatMoney(tl.principalOriginal)}
              </div>
              {tl.creditLimit && (
                <>
                  <div>
                    <strong>Limit:</strong> {formatMoney(tl.creditLimit)}
                  </div>
                  <div>
                    <strong>Utilization:</strong> {utilization.toFixed(1)}%
                  </div>
                </>
              )}
              <div>
                <strong>Opened:</strong> Month {tl.openedAtMonth}
              </div>
              <div>
                <strong>Age:</strong> {record.lastUpdatedMonth - tl.openedAtMonth} months
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
