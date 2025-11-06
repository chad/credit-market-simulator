import { SecuritizationMetrics } from '../lib/securitizer';
import { formatMoney, formatPercent } from '../lib/utils';

interface Props {
  securities: SecuritizationMetrics[];
}

export function SecuritizationOverview({ securities }: Props) {
  if (securities.length === 0) {
    return (
      <div style={{
        padding: '24px',
        backgroundColor: '#f9fafb',
        borderRadius: '8px',
        border: '1px solid #e5e7eb'
      }}>
        <h3 style={{ marginTop: 0, color: '#111827' }}>Securitization</h3>
        <p style={{ color: '#6b7280' }}>
          No securities created yet. Enable securitization and run for 6+ months to see loan packages.
        </p>

        <div style={{
          marginTop: '16px',
          padding: '16px',
          backgroundColor: '#eff6ff',
          borderRadius: '6px',
          borderLeft: '4px solid #3b82f6'
        }}>
          <h4 style={{ marginTop: 0, color: '#1e40af', fontSize: '14px' }}>
            💡 What is Securitization?
          </h4>
          <p style={{ margin: '8px 0', fontSize: '13px', color: '#1e40af' }}>
            Securitization is when lenders package many loans together and sell them as securities to investors.
            This gives lenders cash to make more loans, while investors get predictable income streams.
          </p>
          <p style={{ margin: '8px 0', fontSize: '13px', color: '#1e40af' }}>
            <strong>Why it matters:</strong> This process is how mortgage-backed securities (MBS) work -
            the same securities that triggered the 2008 financial crisis when too many subprime loans defaulted.
          </p>
        </div>
      </div>
    );
  }

  const activeSecurities = securities.filter(s => s.status === 'Active');
  const maturedSecurities = securities.filter(s => s.status === 'Matured');

  return (
    <div style={{ padding: '24px' }}>
      <h3 style={{ marginTop: 0, color: '#111827' }}>Securities ({securities.length})</h3>

      {/* Educational Explainer */}
      <div style={{
        marginBottom: '24px',
        padding: '16px',
        backgroundColor: '#eff6ff',
        borderRadius: '6px',
        borderLeft: '4px solid #3b82f6'
      }}>
        <h4 style={{ marginTop: 0, color: '#1e40af', fontSize: '14px' }}>
          💡 How Asset-Backed Securities (ABS) Work
        </h4>
        <p style={{ margin: '8px 0', fontSize: '13px', color: '#1e40af' }}>
          Every 6 months, the simulator packages eligible loans (20+ loans, at least 3 months old)
          into a <strong>security</strong>. Investors buy shares of this security and receive:
        </p>
        <ul style={{ margin: '8px 0', fontSize: '13px', color: '#1e40af', paddingLeft: '24px' }}>
          <li><strong>Interest payments</strong> from borrowers making monthly loan payments</li>
          <li><strong>Principal repayment</strong> as loans are paid down</li>
        </ul>
        <p style={{ margin: '8px 0', fontSize: '13px', color: '#1e40af' }}>
          The <strong>coupon APR</strong> is what the security promises to pay (typically 85% of the avg loan APR).
          The difference covers servicing fees and provides a cushion for defaults.
        </p>
      </div>

      {/* Active Securities */}
      {activeSecurities.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <h4 style={{ color: '#059669', marginBottom: '12px' }}>Active Securities</h4>
          <div style={{ display: 'grid', gap: '16px' }}>
            {activeSecurities.map(sec => (
              <SecurityCard key={sec.securityId} security={sec} />
            ))}
          </div>
        </div>
      )}

      {/* Matured Securities */}
      {maturedSecurities.length > 0 && (
        <div>
          <h4 style={{ color: '#6b7280', marginBottom: '12px' }}>Matured Securities</h4>
          <div style={{ display: 'grid', gap: '16px' }}>
            {maturedSecurities.map(sec => (
              <SecurityCard key={sec.securityId} security={sec} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SecurityCard({ security }: { security: SecuritizationMetrics }) {
  const defaultRate = security.originalPrincipal > 0
    ? security.cumulativeDefaults / security.originalPrincipal
    : 0;

  const statusColor = security.status === 'Active' ? '#059669' : '#6b7280';
  const statusBg = security.status === 'Active' ? '#d1fae5' : '#f3f4f6';

  return (
    <div style={{
      padding: '16px',
      backgroundColor: '#ffffff',
      borderRadius: '8px',
      border: '1px solid #e5e7eb',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
        <div>
          <h4 style={{ margin: 0, color: '#111827', fontSize: '16px' }}>{security.name}</h4>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#6b7280' }}>
            Created Month {security.creationMonth} • {security.totalLoans} loans
          </p>
        </div>
        <span style={{
          padding: '4px 12px',
          backgroundColor: statusBg,
          color: statusColor,
          borderRadius: '12px',
          fontSize: '12px',
          fontWeight: 600
        }}>
          {security.status}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginTop: '16px' }}>
        <Metric
          label="Coupon APR"
          value={formatPercent(security.currentYield)}
          tooltip="Interest rate paid to investors"
        />
        <Metric
          label="Current Principal"
          value={formatMoney(security.currentPrincipal)}
          tooltip="Remaining loan balances in the pool"
        />
        <Metric
          label="Default Rate"
          value={formatPercent(defaultRate)}
          tooltip="Loans that have defaulted / original principal"
          isNegative={defaultRate > 0.05}
        />
      </div>

      <div style={{
        marginTop: '12px',
        paddingTop: '12px',
        borderTop: '1px solid #e5e7eb',
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '12px'
      }}>
        <SmallMetric
          label="Monthly Interest"
          value={formatMoney(security.monthlyInterestDistributed)}
        />
        <SmallMetric
          label="Monthly Principal"
          value={formatMoney(security.monthlyPrincipalDistributed)}
        />
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  tooltip,
  isNegative = false
}: {
  label: string;
  value: string;
  tooltip?: string;
  isNegative?: boolean;
}) {
  return (
    <div>
      <div style={{
        fontSize: '12px',
        color: '#6b7280',
        marginBottom: '4px',
        display: 'flex',
        alignItems: 'center',
        gap: '4px'
      }}>
        {label}
        {tooltip && (
          <span
            title={tooltip}
            style={{
              cursor: 'help',
              color: '#9ca3af',
              fontSize: '11px'
            }}
          >
            ⓘ
          </span>
        )}
      </div>
      <div style={{
        fontSize: '18px',
        fontWeight: 600,
        color: isNegative ? '#dc2626' : '#111827'
      }}>
        {value}
      </div>
    </div>
  );
}

function SmallMetric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ fontSize: '11px', color: '#6b7280', marginBottom: '2px' }}>
        {label}
      </div>
      <div style={{ fontSize: '14px', fontWeight: 600, color: '#111827' }}>
        {value}
      </div>
    </div>
  );
}
