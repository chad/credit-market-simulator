import { BorrowerProfile } from '../lib/types';
import { MarketSim } from '../lib/marketSim';
import { formatMoney } from '../lib/utils';

interface CashFlowBreakdownProps {
  borrower: BorrowerProfile;
  sim: MarketSim;
}

export function CashFlowBreakdown({ borrower, sim }: CashFlowBreakdownProps) {
  const loans = sim.getAllLoans().filter(
    l => l.borrowerId === borrower.id && l.status === 'Active'
  );

  const totalMonthlyPayments = loans.reduce((sum, loan) => sum + loan.monthlyPayment, 0);
  const netIncome = borrower.monthlyIncome - borrower.monthlyExpenses;
  const netAfterPayments = netIncome - totalMonthlyPayments;

  // Check if borrower can afford everything
  const totalNeeded = borrower.monthlyExpenses + totalMonthlyPayments;
  const availableAfterIncome = borrower.cashOnHand + borrower.monthlyIncome;
  const canAffordEverything = availableAfterIncome >= totalNeeded;

  return (
    <div style={{ marginTop: '1rem', padding: '1rem', background: '#f0f9ff', borderRadius: '8px' }}>
      <h4 style={{ marginBottom: '0.75rem', color: '#0369a1' }}>Monthly Cash Flow</h4>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Income</span>
          <strong style={{ color: '#22c55e' }}>+{formatMoney(borrower.monthlyIncome)}</strong>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Expenses</span>
          <strong style={{ color: '#ef4444' }}>-{formatMoney(borrower.monthlyExpenses)}</strong>
        </div>

        {totalMonthlyPayments > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Loan Payments ({loans.length})</span>
            <strong style={{ color: '#ef4444' }}>-{formatMoney(totalMonthlyPayments)}</strong>
          </div>
        )}

        <div style={{
          borderTop: '2px solid #0369a1',
          paddingTop: '0.5rem',
          marginTop: '0.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          fontWeight: 600
        }}>
          <span>Net Monthly</span>
          <span style={{ color: netAfterPayments >= 0 ? '#22c55e' : '#ef4444' }}>
            {netAfterPayments >= 0 ? '+' : ''}{formatMoney(netAfterPayments)}
          </span>
        </div>
      </div>

      {netAfterPayments > 0 && canAffordEverything && (
        <p style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: '#075985' }}>
          💡 Your cash grows by {formatMoney(netAfterPayments)} each month because income exceeds all expenses and payments.
        </p>
      )}

      {netAfterPayments < 0 && (
        <p style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: '#991b1b' }}>
          ⚠️ Warning: You're short {formatMoney(Math.abs(netAfterPayments))}/month. You'll miss payments and hurt your credit!
        </p>
      )}

      {!canAffordEverything && borrower.cashOnHand < totalMonthlyPayments && (
        <p style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: '#991b1b', fontWeight: 600 }}>
          🚨 Critical: Cash too low! You can't afford loan payments. Your credit score will drop!
        </p>
      )}

      {borrower.cashOnHand === 0 && (
        <p style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: '#991b1b', fontWeight: 600 }}>
          🚨 $0 cash! You're cutting expenses and can't make loan payments. This will severely damage your credit.
        </p>
      )}
    </div>
  );
}
