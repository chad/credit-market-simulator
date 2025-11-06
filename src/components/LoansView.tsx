import { MarketSim } from '../lib/marketSim';
import { formatMoney, formatPercent } from '../lib/utils';

interface LoansViewProps {
  sim: MarketSim;
}

export function LoansView({ sim }: LoansViewProps) {
  const loans = sim.getAllLoans();
  const lateLoans = loans.filter(l => l.status !== 'Active' && l.status !== 'PaidOff');

  if (loans.length === 0) {
    return (
      <p style={{ color: '#666', fontStyle: 'italic' }}>
        No active loans. Apply for credit to get started!
      </p>
    );
  }

  return (
    <div>
      {lateLoans.length > 0 && (
        <div style={{
          padding: '1rem',
          background: '#fee2e2',
          border: '2px solid #ef4444',
          borderRadius: '8px',
          marginBottom: '1rem'
        }}>
          <strong style={{ color: '#991b1b' }}>
            ⚠️ {lateLoans.length} loan{lateLoans.length > 1 ? 's' : ''} with payment issues!
          </strong>
          <p style={{ fontSize: '0.85rem', color: '#991b1b', marginTop: '0.25rem' }}>
            Missing payments severely damages your credit score.
          </p>
        </div>
      )}

      <div className="tradelines-list">
      {loans.map((loan) => {
        const remainingMonths = loan.principalCurrent > 0
          ? Math.ceil(loan.principalCurrent / (loan.monthlyPayment - (loan.principalCurrent * loan.terms.apr / 12)))
          : 0;

        return (
          <div key={loan.id} className={`tradeline-item status-${loan.status}`}>
            <div className="tradeline-header">
              <span className="tradeline-type">
                {loan.terms.type === 'CreditCard' ? 'Credit Card' : loan.terms.type}
              </span>
              <span className={`tradeline-status ${loan.status}`}>{loan.status}</span>
            </div>

            <div className="tradeline-details">
              <div>
                <strong>Balance:</strong> {formatMoney(loan.principalCurrent)}
              </div>
              <div>
                <strong>Original:</strong> {formatMoney(loan.principalOriginal)}
              </div>
              <div>
                <strong>APR:</strong> {formatPercent(loan.terms.apr)}
              </div>
              <div>
                <strong>Payment:</strong> {formatMoney(loan.monthlyPayment)}/mo
              </div>
              <div>
                <strong>Term:</strong> {loan.terms.termMonths} months
              </div>
              {loan.status === 'Active' && (
                <div>
                  <strong>Remaining:</strong> ~{remainingMonths} months
                </div>
              )}
            </div>
          </div>
        );
      })}
      </div>
    </div>
  );
}
