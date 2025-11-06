import { Handle, Position } from '@xyflow/react';

interface BorrowerPoolNodeProps {
  data: {
    count: number;
    avgScore: number;
  };
}

export function BorrowerPoolNode({ data }: BorrowerPoolNodeProps) {
  return (
    <div style={{
      padding: '16px',
      borderRadius: '12px',
      background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
      color: 'white',
      minWidth: '180px',
      boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
      border: '2px solid #1d4ed8'
    }}>
      <Handle type="target" position={Position.Left} style={{ opacity: 0 }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <span style={{ fontSize: '24px' }}>👥</span>
        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>Borrowers</h3>
      </div>

      <div style={{ fontSize: '13px', opacity: 0.95 }}>
        <div style={{ marginBottom: '4px' }}>
          <strong>{data.count}</strong> consumers
        </div>
        <div>
          Avg Score: <strong>{data.avgScore}</strong>
        </div>
      </div>

      <Handle type="source" position={Position.Right} style={{ background: '#10b981' }} />
    </div>
  );
}
