import { Handle, Position } from '@xyflow/react';
import { formatMoney } from '../../lib/utils';

interface InvestorNodeProps {
  data: {
    name: string;
    type: string;
    deployedCapital: number;
    availableCash: number;
  };
}

export function InvestorNode({ data }: InvestorNodeProps) {
  return (
    <div style={{
      padding: '12px',
      borderRadius: '10px',
      background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
      color: 'white',
      minWidth: '140px',
      boxShadow: '0 4px 12px rgba(236, 72, 153, 0.3)',
      border: '2px solid #be123c'
    }}>
      <Handle type="target" position={Position.Left} style={{ background: '#ec4899' }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
        <span style={{ fontSize: '18px' }}>💰</span>
        <h4 style={{ margin: 0, fontSize: '12px', fontWeight: 600 }}>{data.name}</h4>
      </div>

      <div style={{ fontSize: '10px', opacity: 0.95 }}>
        <div>Deployed: <strong>{formatMoney(data.deployedCapital)}</strong></div>
        <div>Cash: <strong>{formatMoney(data.availableCash)}</strong></div>
      </div>
    </div>
  );
}
