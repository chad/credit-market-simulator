import { MarketMetrics } from '../lib/marketStats';
import { formatMoney, formatPercent } from '../lib/utils';

interface MarketOverviewProps {
  metrics: MarketMetrics | null;
}

export function MarketOverview({ metrics }: MarketOverviewProps) {
  if (!metrics) {
    return (
      <p style={{ color: '#666', fontStyle: 'italic' }}>
        No market data yet. Start the simulation to see metrics.
      </p>
    );
  }

  return (
    <div>
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="stat-item">
          <div className="stat-label">Total Borrowers</div>
          <div className="stat-value">{metrics.totalBorrowers.toLocaleString()}</div>
        </div>

        <div className="stat-item">
          <div className="stat-label">Avg Credit Score</div>
          <div className="stat-value">{Math.round(metrics.averageScore)}</div>
        </div>

        <div className="stat-item">
          <div className="stat-label">Active Loans</div>
          <div className="stat-value">{metrics.activeLoans.toLocaleString()}</div>
        </div>

        <div className="stat-item">
          <div className="stat-label">Total Principal</div>
          <div className="stat-value">{formatMoney(metrics.totalPrincipalOutstanding)}</div>
        </div>

        <div className="stat-item">
          <div className="stat-label">Default Rate</div>
          <div className="stat-value" style={{ color: metrics.defaultRate > 0.05 ? '#ef4444' : '#22c55e' }}>
            {formatPercent(metrics.defaultRate)}
          </div>
        </div>

        <div className="stat-item">
          <div className="stat-label">Avg APR</div>
          <div className="stat-value">{formatPercent(metrics.averageAPR)}</div>
        </div>
      </div>

      <div style={{ marginTop: '1.5rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Credit Score Distribution</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', background: '#f0fdf4', borderRadius: '4px' }}>
            <span>Excellent (800+)</span>
            <strong>{metrics.scoreDistribution.excellent} ({formatPercent(metrics.scoreDistribution.excellent / metrics.totalBorrowers)})</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', background: '#ecfdf5', borderRadius: '4px' }}>
            <span>Very Good (740-799)</span>
            <strong>{metrics.scoreDistribution.veryGood} ({formatPercent(metrics.scoreDistribution.veryGood / metrics.totalBorrowers)})</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', background: '#fef9c3', borderRadius: '4px' }}>
            <span>Good (670-739)</span>
            <strong>{metrics.scoreDistribution.good} ({formatPercent(metrics.scoreDistribution.good / metrics.totalBorrowers)})</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', background: '#fed7aa', borderRadius: '4px' }}>
            <span>Fair (580-669)</span>
            <strong>{metrics.scoreDistribution.fair} ({formatPercent(metrics.scoreDistribution.fair / metrics.totalBorrowers)})</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', background: '#fee2e2', borderRadius: '4px' }}>
            <span>Poor (&lt;580)</span>
            <strong>{metrics.scoreDistribution.poor} ({formatPercent(metrics.scoreDistribution.poor / metrics.totalBorrowers)})</strong>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '1.5rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>This Month</h3>
        <div className="stats-grid">
          <div className="stat-item">
            <div className="stat-label">Applications</div>
            <div className="stat-value">{metrics.applicationsThisMonth}</div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Approval Rate</div>
            <div className="stat-value">{formatPercent(metrics.approvalRate)}</div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Originated</div>
            <div className="stat-value">{formatMoney(metrics.volumeOriginatedThisMonth)}</div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Delinquency Rate</div>
            <div className="stat-value" style={{ color: metrics.delinquencyRate > 0.05 ? '#ef4444' : '#22c55e' }}>
              {formatPercent(metrics.delinquencyRate)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
