import { BorrowerProfile } from '../lib/types';
import { Bureau } from '../lib/bureau';
import { formatMoney } from '../lib/utils';

interface Props {
  borrowers: BorrowerProfile[];
  bureau: Bureau;
}

interface SegmentStats {
  tier: string;
  count: number;
  avgScore: number;
  avgCash: number;
  avgIncome: number;
  scoreRange: string;
  color: string;
}

export function BorrowerSegmentView({ borrowers, bureau }: Props) {
  const segments = analyzeBorrowers(borrowers, bureau);
  const totalBorrowers = borrowers.length;

  return (
    <div style={{ padding: '20px' }}>
      <h3 style={{ marginTop: 0, color: '#111827' }}>Borrower Segments</h3>

      <div style={{
        marginBottom: '20px',
        padding: '14px',
        backgroundColor: '#eff6ff',
        borderRadius: '6px',
        borderLeft: '4px solid #3b82f6'
      }}>
        <h4 style={{ margin: '0 0 8px 0', color: '#1e40af', fontSize: '14px' }}>
          💡 Understanding Credit Tiers
        </h4>
        <p style={{ margin: 0, fontSize: '13px', color: '#1e40af' }}>
          Borrowers are segmented by credit score into risk tiers. Watch how economic shocks
          push borrowers down tiers (recession) or help them climb up (boom).
        </p>
      </div>

      <div style={{ display: 'grid', gap: '16px' }}>
        {segments.map((segment) => (
          <SegmentCard key={segment.tier} segment={segment} total={totalBorrowers} />
        ))}
      </div>

      {/* Distribution Summary */}
      <div style={{
        marginTop: '20px',
        padding: '16px',
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        border: '1px solid #e5e7eb'
      }}>
        <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#111827' }}>
          Segment Distribution
        </h4>
        <div style={{ display: 'flex', height: '40px', borderRadius: '6px', overflow: 'hidden' }}>
          {segments.map((segment) => {
            const percentage = (segment.count / totalBorrowers) * 100;
            return (
              <div
                key={segment.tier}
                style={{
                  width: `${percentage}%`,
                  backgroundColor: segment.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '12px',
                  fontWeight: 600
                }}
                title={`${segment.tier}: ${segment.count} (${percentage.toFixed(1)}%)`}
              >
                {percentage >= 8 && `${Math.round(percentage)}%`}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SegmentCard({ segment, total }: { segment: SegmentStats; total: number }) {
  const percentage = ((segment.count / total) * 100).toFixed(1);

  return (
    <div style={{
      padding: '16px',
      backgroundColor: '#ffffff',
      borderRadius: '8px',
      border: '1px solid #e5e7eb',
      borderLeft: `4px solid ${segment.color}`,
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
        <div>
          <h4 style={{ margin: 0, color: '#111827', fontSize: '16px' }}>{segment.tier}</h4>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#6b7280' }}>
            {segment.scoreRange}
          </p>
        </div>
        <div style={{
          padding: '4px 12px',
          backgroundColor: `${segment.color}20`,
          color: segment.color,
          borderRadius: '12px',
          fontSize: '13px',
          fontWeight: 600
        }}>
          {segment.count} ({percentage}%)
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '12px',
        paddingTop: '12px',
        borderTop: '1px solid #e5e7eb'
      }}>
        <Metric label="Avg Score" value={Math.round(segment.avgScore).toString()} />
        <Metric label="Avg Cash" value={formatMoney(segment.avgCash)} />
        <Metric label="Avg Income" value={formatMoney(segment.avgIncome)} />
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ fontSize: '11px', color: '#6b7280', marginBottom: '4px' }}>
        {label}
      </div>
      <div style={{ fontSize: '15px', fontWeight: 600, color: '#111827' }}>
        {value}
      </div>
    </div>
  );
}

function analyzeBorrowers(borrowers: BorrowerProfile[], bureau: Bureau): SegmentStats[] {
  const segments: Record<string, { scores: number[]; cash: number[]; income: number[] }> = {
    Excellent: { scores: [], cash: [], income: [] },
    Good: { scores: [], cash: [], income: [] },
    Fair: { scores: [], cash: [], income: [] },
    Poor: { scores: [], cash: [], income: [] },
    VeryPoor: { scores: [], cash: [], income: [] },
  };

  borrowers.forEach((b) => {
    const score = bureau.get(b.id).score;
    let tier: string;

    if (score >= 760) tier = 'Excellent';
    else if (score >= 700) tier = 'Good';
    else if (score >= 640) tier = 'Fair';
    else if (score >= 580) tier = 'Poor';
    else tier = 'VeryPoor';

    segments[tier].scores.push(score);
    segments[tier].cash.push(b.cashOnHand);
    segments[tier].income.push(b.monthlyIncome);
  });

  const result: SegmentStats[] = [
    {
      tier: 'Excellent (Prime)',
      scoreRange: '760+',
      count: segments.Excellent.scores.length,
      avgScore: avg(segments.Excellent.scores),
      avgCash: avg(segments.Excellent.cash),
      avgIncome: avg(segments.Excellent.income),
      color: '#10b981',
    },
    {
      tier: 'Good (Prime)',
      scoreRange: '700-759',
      count: segments.Good.scores.length,
      avgScore: avg(segments.Good.scores),
      avgCash: avg(segments.Good.cash),
      avgIncome: avg(segments.Good.income),
      color: '#14b8a6',
    },
    {
      tier: 'Fair (Near-Prime)',
      scoreRange: '640-699',
      count: segments.Fair.scores.length,
      avgScore: avg(segments.Fair.scores),
      avgCash: avg(segments.Fair.cash),
      avgIncome: avg(segments.Fair.income),
      color: '#f59e0b',
    },
    {
      tier: 'Poor (Subprime)',
      scoreRange: '580-639',
      count: segments.Poor.scores.length,
      avgScore: avg(segments.Poor.scores),
      avgCash: avg(segments.Poor.cash),
      avgIncome: avg(segments.Poor.income),
      color: '#f97316',
    },
    {
      tier: 'Very Poor (Deep Subprime)',
      scoreRange: 'Below 580',
      count: segments.VeryPoor.scores.length,
      avgScore: avg(segments.VeryPoor.scores),
      avgCash: avg(segments.VeryPoor.cash),
      avgIncome: avg(segments.VeryPoor.income),
      color: '#dc2626',
    },
  ];

  return result.filter((s) => s.count > 0);
}

function avg(arr: number[]): number {
  if (arr.length === 0) return 0;
  return arr.reduce((sum, n) => sum + n, 0) / arr.length;
}
