import { BorrowerProfile } from '../lib/types';
import { MarketSim } from '../lib/marketSim';
import { formatMoney, formatPercent } from '../lib/utils';
import { CashFlowBreakdown } from './CashFlowBreakdown';

interface FinancialStatsProps {
  borrower: BorrowerProfile;
  sim: MarketSim;
}

export function FinancialStats({ borrower, sim }: FinancialStatsProps) {
  const netMonthly = borrower.monthlyIncome - borrower.monthlyExpenses;
  const dti = borrower.monthlyExpenses / borrower.monthlyIncome;

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-item">
          <div className="stat-label">Monthly Income</div>
          <div className="stat-value" style={{ color: '#22c55e' }}>
            {formatMoney(borrower.monthlyIncome)}
          </div>
        </div>

        <div className="stat-item">
          <div className="stat-label">Monthly Expenses</div>
          <div className="stat-value" style={{ color: '#ef4444' }}>
            {formatMoney(borrower.monthlyExpenses)}
          </div>
        </div>

        <div className="stat-item">
          <div className="stat-label">Cash on Hand</div>
          <div className="stat-value" style={{ color: borrower.cashOnHand < 0 ? '#ef4444' : '#333' }}>
            {formatMoney(borrower.cashOnHand)}
          </div>
        </div>

        <div className="stat-item">
          <div className="stat-label">Net Before Loans</div>
          <div className="stat-value" style={{ color: netMonthly >= 0 ? '#22c55e' : '#ef4444' }}>
            {formatMoney(netMonthly)}
          </div>
        </div>
      </div>

      <CashFlowBreakdown borrower={borrower} sim={sim} />

      <div style={{ marginTop: '1rem', padding: '1rem', background: '#f9f9f9', borderRadius: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          <span>Debt-to-Income (DTI):</span>
          <strong style={{ color: dti > 0.43 ? '#ef4444' : '#22c55e' }}>
            {formatPercent(dti)}
          </strong>
        </div>
        <p style={{ fontSize: '0.85rem', color: '#666' }}>
          Lower DTI improves loan approval chances. Keep it below 43%.
        </p>
      </div>
    </div>
  );
}
