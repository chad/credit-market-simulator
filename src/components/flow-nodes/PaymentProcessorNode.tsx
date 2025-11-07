import { Handle, Position } from '@xyflow/react';

interface PaymentProcessorNodeData {
  name: string;
  paymentsProcessed?: number;
}

export function PaymentProcessorNode({ data }: { data: PaymentProcessorNodeData }) {
  return (
    <div
      style={{
        padding: '12px 16px',
        borderRadius: '8px',
        border: '2px solid #0891b2',
        background: 'linear-gradient(135deg, #cffafe 0%, #a5f3fc 100%)',
        minWidth: '180px',
        boxShadow: '0 4px 6px rgba(8, 145, 178, 0.2)',
      }}
    >
      <Handle type="target" position={Position.Left} />
      <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>💳</div>
      <div style={{ fontWeight: 'bold', fontSize: '0.95rem', color: '#164e63' }}>
        {data.name}
      </div>
      <div style={{ fontSize: '0.7rem', color: '#155e75', marginTop: '2px' }}>
        ACH / Card Networks
      </div>
      {data.paymentsProcessed !== undefined && (
        <div style={{ fontSize: '0.75rem', color: '#155e75', marginTop: '4px' }}>
          {data.paymentsProcessed} payments
        </div>
      )}
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
