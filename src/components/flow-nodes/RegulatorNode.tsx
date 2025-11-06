import { Handle, Position } from '@xyflow/react';

interface RegulatorNodeProps {
  data: {
    name: string;
    watching: string[];
  };
}

export function RegulatorNode({ data }: RegulatorNodeProps) {
  return (
    <div style={{
      padding: '14px',
      borderRadius: '10px',
      background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
      color: 'white',
      minWidth: '160px',
      boxShadow: '0 4px 12px rgba(30, 64, 175, 0.3)',
      border: '2px solid #1e3a8a'
    }}>
      <Handle type="target" position={Position.Top} style={{ background: '#1e40af', opacity: 0.5 }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
        <span style={{ fontSize: '20px' }}>⚖️</span>
        <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>{data.name}</h4>
      </div>

      <div style={{ fontSize: '11px', opacity: 0.95 }}>
        <div>Monitoring: {data.watching.join(', ')}</div>
      </div>
    </div>
  );
}
