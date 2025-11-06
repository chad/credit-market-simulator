import { useState } from 'react';
import { TradelineType } from '../lib/types';
import { DecisionReason } from '../lib/originator';
import { formatMoney, formatPercent } from '../lib/utils';

interface LoanApplicationProps {
  onApply: (amount: number, type: TradelineType) => { loanId: string | null; decision: DecisionReason } | null;
}

export function LoanApplication({ onApply }: LoanApplicationProps) {
  const [loanType, setLoanType] = useState<TradelineType>('CreditCard');
  const [amount, setAmount] = useState('5000');
  const [lastDecision, setLastDecision] = useState<DecisionReason | null>(null);

  const loanTypes: TradelineType[] = ['CreditCard', 'PersonalLoan', 'Auto'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const result = onApply(parseFloat(amount), loanType);
    if (result) {
      setLastDecision(result.decision);
    }
  };

  return (
    <div>
      <form className="loan-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Loan Type</label>
          <div className="loan-type-selector">
            {loanTypes.map((type) => (
              <button
                key={type}
                type="button"
                className={`loan-type-btn ${loanType === type ? 'active' : ''}`}
                onClick={() => setLoanType(type)}
              >
                {type === 'CreditCard' ? 'Credit Card' : type}
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>Amount</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            min="100"
            step="100"
          />
        </div>

        <button type="submit" className="btn btn-primary">
          Apply for {formatMoney(parseFloat(amount))}
        </button>
      </form>

      {lastDecision && (
        <div className={`decision-box ${lastDecision.approved ? 'approved' : 'denied'}`}>
          <strong>{lastDecision.approved ? 'Approved!' : 'Denied'}</strong>
          <p style={{ marginTop: '0.5rem' }}>{lastDecision.reason}</p>
          {lastDecision.approved && (
            <>
              <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
                APR: {formatPercent(lastDecision.apr)} | Credit Score: {lastDecision.score} |
                DTI: {formatPercent(lastDecision.dti)}
              </p>
              <p style={{ marginTop: '0.5rem', fontSize: '0.85rem', fontStyle: 'italic' }}>
                💰 Loan proceeds (minus 4% fee) added to your cash. You must make monthly payments or risk late fees and credit score damage!
              </p>
            </>
          )}
        </div>
      )}

      <div style={{ marginTop: '1rem', padding: '1rem', background: '#f0f9ff', borderRadius: '8px' }}>
        <h4 style={{ marginBottom: '0.5rem', color: '#0369a1' }}>How it works:</h4>
        <ul style={{ marginLeft: '1.5rem', fontSize: '0.9rem', color: '#075985' }}>
          <li>Your credit score affects your APR (interest rate)</li>
          <li>Higher scores get lower rates (12-18% APR)</li>
          <li>Lower scores get higher rates (32-45% APR)</li>
          <li>Approval based on debt-to-income ratio</li>
          <li>4% origination fee deducted from disbursement</li>
        </ul>
      </div>
    </div>
  );
}
