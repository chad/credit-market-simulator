import { Handle, Position } from '@xyflow/react';

interface ServicerNodeProps {
  data: {
    id: string;
    name: string;
    loansServiced: number;
  };
}

export function ServicerNode({ data }: ServicerNodeProps) {
  return (
    <div style={{
      padding: '14px',
      borderRadius: '10px',
      background: 'linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)',
      color: 'white',
      minWidth: '150px',
      boxShadow: '0 4px 12px rgba(20, 184, 166, 0.3)',
      border: '2px solid #0f766e'
    }}>
      <Handle type="target" position={Position.Left} style={{ background: '#10b981' }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
        <span style={{ fontSize: '18px' }}>💼</span>
        <h4 style={{ margin: 0, fontSize: '13px', fontWeight: 600 }}>Servicer</h4>
      </div>

      <div style={{ fontSize: '11px', opacity: 0.95 }}>
        <div>Servicing: <strong>{data.loansServiced}</strong> loans</div>
      </div>

      <Handle type="source" position={Position.Bottom} style={{ background: '#8b5cf6' }} />
      <Handle type="source" position={Position.Right} style={{ background: '#f59e0b' }} />
    </div>
  );
}
