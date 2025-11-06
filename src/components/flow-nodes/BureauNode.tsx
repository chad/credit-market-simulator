import { Handle, Position } from '@xyflow/react';

interface BureauNodeProps {
  data: {
    totalRecords: number;
    avgScore: number;
  };
}

export function BureauNode({ data }: BureauNodeProps) {
  return (
    <div style={{
      padding: '14px',
      borderRadius: '10px',
      background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
      color: 'white',
      minWidth: '160px',
      boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)',
      border: '2px solid #6d28d9'
    }}>
      <Handle type="target" position={Position.Top} style={{ background: '#8b5cf6' }} />
      <Handle type="target" position={Position.Left} style={{ background: '#14b8a6' }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
        <span style={{ fontSize: '20px' }}>📊</span>
        <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>Credit Bureau</h4>
      </div>

      <div style={{ fontSize: '11px', opacity: 0.95 }}>
        <div>Records: <strong>{data.totalRecords}</strong></div>
        <div>Avg Score: <strong>{data.avgScore}</strong></div>
      </div>

      <Handle type="source" position={Position.Right} style={{ background: '#8b5cf6' }} />
    </div>
  );
}
