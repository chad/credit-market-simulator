import { InvestorMetrics, INVESTOR_STRATEGIES } from '../lib/investorManager';
import { formatMoney, formatPercent } from '../lib/utils';

interface Props {
  investors: InvestorMetrics[];
}

export function InvestorDashboard({ investors }: Props) {
  const totalCapital = investors.reduce((sum, inv) => sum + inv.totalCapital, 0);
  const totalDeployed = investors.reduce((sum, inv) => sum + inv.deployedCapital, 0);
  const totalReturns = investors.reduce((sum, inv) => sum + inv.totalReturns, 0);

  return (
    <div style={{ padding: '24px' }}>
      <h3 style={{ marginTop: 0, color: '#111827' }}>Investor Portfolios</h3>

      {/* Educational Explainer */}
      <div style={{
        marginBottom: '24px',
        padding: '16px',
        backgroundColor: '#fef3c7',
        borderRadius: '6px',
        borderLeft: '4px solid #f59e0b'
      }}>
        <h4 style={{ marginTop: 0, color: '#92400e', fontSize: '14px' }}>
          💡 Why Different Investors Buy Securities
        </h4>
        <p style={{ margin: '8px 0', fontSize: '13px', color: '#92400e' }}>
          Different investors have different goals and risk tolerances:
        </p>
        <ul style={{ margin: '8px 0', fontSize: '13px', color: '#92400e', paddingLeft: '24px' }}>
          <li><strong>Pension Funds & Insurance</strong> need safe, predictable returns to pay retirees/claims</li>
          <li><strong>Banks & Mutual Funds</strong> balance risk and return for steady growth</li>
          <li><strong>Hedge Funds</strong> chase high returns and accept higher risk</li>
        </ul>
        <p style={{ margin: '8px 0', fontSize: '13px', color: '#92400e' }}>
          Each investor type automatically allocates capital based on their strategy when new securities are created.
        </p>
      </div>

      {/* Summary Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '16px',
        marginBottom: '24px'
      }}>
        <SummaryCard
          label="Total Capital"
          value={formatMoney(totalCapital)}
          color="#3b82f6"
        />
        <SummaryCard
          label="Deployed"
          value={formatMoney(totalDeployed)}
          color="#059669"
        />
        <SummaryCard
          label="Returns Earned"
          value={formatMoney(totalReturns)}
          color="#8b5cf6"
        />
      </div>

      {/* Investor Cards */}
      <div style={{ display: 'grid', gap: '16px' }}>
        {investors.map(investor => (
          <InvestorCard key={investor.id} investor={investor} />
        ))}
      </div>
    </div>
  );
}

function SummaryCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{
      padding: '16px',
      backgroundColor: '#ffffff',
      borderRadius: '8px',
      border: '1px solid #e5e7eb'
    }}>
      <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '8px' }}>
        {label}
      </div>
      <div style={{ fontSize: '24px', fontWeight: 700, color }}>
        {value}
      </div>
    </div>
  );
}

function InvestorCard({ investor }: { investor: InvestorMetrics }) {
  const strategy = INVESTOR_STRATEGIES[investor.type];
  const deploymentRate = investor.totalCapital > 0
    ? investor.deployedCapital / investor.totalCapital
    : 0;

  const yieldVsTarget = investor.currentYield - investor.targetReturn;
  const yieldStatus = yieldVsTarget >= 0 ? 'meeting' : 'below';

  const riskColor = {
    Low: '#059669',
    Medium: '#f59e0b',
    High: '#dc2626'
  }[investor.riskAppetite] || '#6b7280';

  return (
    <div style={{
      padding: '20px',
      backgroundColor: '#ffffff',
      borderRadius: '8px',
      border: '1px solid #e5e7eb',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
    }}>
      {/* Header */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
          <div>
            <h4 style={{ margin: 0, color: '#111827', fontSize: '18px' }}>{investor.name}</h4>
            <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#6b7280' }}>
              {investor.type.replace(/([A-Z])/g, ' $1').trim()}
            </p>
          </div>
          <span style={{
            padding: '4px 12px',
            backgroundColor: `${riskColor}20`,
            color: riskColor,
            borderRadius: '12px',
            fontSize: '12px',
            fontWeight: 600
          }}>
            {investor.riskAppetite} Risk
          </span>
        </div>

        {/* Strategy Description */}
        <p style={{
          margin: '12px 0 0 0',
          fontSize: '13px',
          color: '#4b5563',
          fontStyle: 'italic',
          padding: '12px',
          backgroundColor: '#f9fafb',
          borderRadius: '6px'
        }}>
          {strategy.description}
        </p>
      </div>

      {/* Metrics Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '16px',
        paddingTop: '16px',
        borderTop: '1px solid #e5e7eb'
      }}>
        <InvestorMetric
          label="Available Cash"
          value={formatMoney(investor.availableCash)}
          subtext={`${Math.round(deploymentRate * 100)}% deployed`}
        />
        <InvestorMetric
          label="Invested"
          value={formatMoney(investor.deployedCapital)}
          subtext={`${investor.positions} positions`}
        />
        <InvestorMetric
          label="Target Return"
          value={formatPercent(investor.targetReturn)}
          subtext="Annual goal"
        />
        <InvestorMetric
          label="Current Yield"
          value={formatPercent(investor.currentYield)}
          subtext={yieldStatus === 'meeting' ? '✓ Meeting target' : '⚠ Below target'}
          highlight={yieldStatus === 'meeting' ? '#059669' : '#f59e0b'}
        />
      </div>

      {/* Performance Bar */}
      {investor.deployedCapital > 0 && (
        <div style={{ marginTop: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ fontSize: '12px', color: '#6b7280' }}>
              Portfolio Performance
            </span>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#111827' }}>
              {formatMoney(investor.totalReturns)} earned
            </span>
          </div>
          <div style={{
            height: '6px',
            backgroundColor: '#e5e7eb',
            borderRadius: '3px',
            overflow: 'hidden'
          }}>
            <div style={{
              height: '100%',
              width: `${Math.min(100, (investor.currentYield / investor.targetReturn) * 100)}%`,
              backgroundColor: yieldStatus === 'meeting' ? '#059669' : '#f59e0b',
              transition: 'width 0.3s ease'
            }} />
          </div>
        </div>
      )}
    </div>
  );
}

function InvestorMetric({
  label,
  value,
  subtext,
  highlight
}: {
  label: string;
  value: string;
  subtext?: string;
  highlight?: string;
}) {
  return (
    <div>
      <div style={{ fontSize: '11px', color: '#6b7280', marginBottom: '4px' }}>
        {label}
      </div>
      <div style={{
        fontSize: '16px',
        fontWeight: 600,
        color: highlight || '#111827'
      }}>
        {value}
      </div>
      {subtext && (
        <div style={{
          fontSize: '11px',
          color: highlight || '#9ca3af',
          marginTop: '2px'
        }}>
          {subtext}
        </div>
      )}
    </div>
  );
}
