import { OriginatorMetrics } from '../lib/marketSimulator';
import { formatMoney, formatPercent } from '../lib/utils';

interface OriginatorComparisonProps {
  originators: OriginatorMetrics[];
}

export function OriginatorComparison({ originators }: OriginatorComparisonProps) {
  if (originators.length === 0) {
    return (
      <p style={{ color: '#666', fontStyle: 'italic' }}>
        No originator data yet.
      </p>
    );
  }

  return (
    <div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #ddd' }}>
              <th style={{ padding: '0.75rem', textAlign: 'left' }}>Lender</th>
              <th style={{ padding: '0.75rem', textAlign: 'right' }}>Applications</th>
              <th style={{ padding: '0.75rem', textAlign: 'right' }}>Approval Rate</th>
              <th style={{ padding: '0.75rem', textAlign: 'right' }}>Volume</th>
              <th style={{ padding: '0.75rem', textAlign: 'right' }}>Active Loans</th>
              <th style={{ padding: '0.75rem', textAlign: 'right' }}>Avg APR</th>
              <th style={{ padding: '0.75rem', textAlign: 'right' }}>Default Rate</th>
            </tr>
          </thead>
          <tbody>
            {originators.map((orig) => (
              <tr key={orig.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '0.75rem', fontWeight: 500 }}>{orig.name}</td>
                <td style={{ padding: '0.75rem', textAlign: 'right' }}>{orig.applications}</td>
                <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                  <span style={{
                    color: orig.approvalRate > 0.7 ? '#22c55e' : orig.approvalRate > 0.4 ? '#f97316' : '#ef4444'
                  }}>
                    {formatPercent(orig.approvalRate)}
                  </span>
                </td>
                <td style={{ padding: '0.75rem', textAlign: 'right' }}>{formatMoney(orig.volumeOriginated)}</td>
                <td style={{ padding: '0.75rem', textAlign: 'right' }}>{orig.activeLoans}</td>
                <td style={{ padding: '0.75rem', textAlign: 'right' }}>{formatPercent(orig.averageAPR)}</td>
                <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                  <span style={{
                    color: orig.defaultRate < 0.03 ? '#22c55e' : orig.defaultRate < 0.07 ? '#f97316' : '#ef4444'
                  }}>
                    {formatPercent(orig.defaultRate)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f0f9ff', borderRadius: '8px' }}>
        <h4 style={{ marginBottom: '0.5rem', color: '#0369a1' }}>Lender Strategies</h4>
        <ul style={{ marginLeft: '1.5rem', fontSize: '0.9rem', color: '#075985' }}>
          <li><strong>Big Bank</strong>: Conservative approach, focuses on prime borrowers (lower APR, lower default rate)</li>
          <li><strong>Online Lender</strong>: Aggressive approach, targets subprime borrowers (higher APR, higher default rate)</li>
          <li><strong>Credit Union</strong>: Moderate approach, serves mixed customer base (balanced risk/return)</li>
        </ul>
      </div>
    </div>
  );
}
