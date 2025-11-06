import { Handle, Position } from '@xyflow/react';

interface SecuritizerNodeProps {
  data: {
    securities: number;
    activeSecurities: number;
  };
}

export function SecuritizerNode({ data }: SecuritizerNodeProps) {
  return (
    <div style={{
      padding: '14px',
      borderRadius: '10px',
      background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      color: 'white',
      minWidth: '150px',
      boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)',
      border: '2px solid #b45309'
    }}>
      <Handle type="target" position={Position.Left} style={{ background: '#f59e0b' }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
        <span style={{ fontSize: '20px' }}>📦</span>
        <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>Securitizer</h4>
      </div>

      <div style={{ fontSize: '11px', opacity: 0.95 }}>
        <div>Securities: <strong>{data.securities}</strong></div>
        <div>Active: <strong>{data.activeSecurities}</strong></div>
      </div>

      <Handle type="source" position={Position.Right} style={{ background: '#ec4899' }} />
    </div>
  );
}
