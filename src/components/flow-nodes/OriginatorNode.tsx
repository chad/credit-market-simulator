import { Handle, Position } from '@xyflow/react';
import { formatMoney, formatPercent } from '../../lib/utils';

interface OriginatorNodeProps {
  data: {
    id: string;
    name: string;
    approvals: number;
    denials: number;
    volumeOriginated: number;
    activeLoans: number;
    averageAPR: number;
  };
}

export function OriginatorNode({ data }: OriginatorNodeProps) {
  const getStrategyColor = (name: string) => {
    if (name.includes('Big Bank')) return { bg: '#10b981', border: '#059669' };
    if (name.includes('Online')) return { bg: '#f59e0b', border: '#d97706' };
    return { bg: '#14b8a6', border: '#0d9488' };
  };

  const colors = getStrategyColor(data.name);

  return (
    <div style={{
      padding: '14px',
      borderRadius: '10px',
      background: colors.bg,
      color: 'white',
      minWidth: '160px',
      boxShadow: `0 4px 12px ${colors.bg}40`,
      border: `2px solid ${colors.border}`
    }}>
      <Handle type="target" position={Position.Left} style={{ background: '#3b82f6' }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
        <span style={{ fontSize: '20px' }}>🏦</span>
        <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>{data.name}</h4>
      </div>

      <div style={{ fontSize: '11px', opacity: 0.95 }}>
        <div>Loans: <strong>{data.activeLoans}</strong></div>
        <div>Volume: <strong>{formatMoney(data.volumeOriginated)}</strong></div>
        <div>Avg APR: <strong>{formatPercent(data.averageAPR)}</strong></div>
      </div>

      <Handle type="source" position={Position.Right} style={{ background: '#10b981' }} />
      <Handle type="source" position={Position.Bottom} id="to-bureau" style={{ background: '#8b5cf6' }} />
    </div>
  );
}
