import { Handle, Position } from '@xyflow/react';

interface CollectionsNodeData {
  name: string;
  accountsInCollections?: number;
  totalDebt?: number;
}

export function CollectionsNode({ data }: { data: CollectionsNodeData }) {
  return (
    <div
      style={{
        padding: '12px 16px',
        borderRadius: '8px',
        border: '2px solid #dc2626',
        background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
        minWidth: '180px',
        boxShadow: '0 4px 6px rgba(220, 38, 38, 0.2)',
      }}
    >
      <Handle type="target" position={Position.Top} />
      <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>🚨</div>
      <div style={{ fontWeight: 'bold', fontSize: '0.95rem', color: '#991b1b' }}>
        {data.name}
      </div>
      {data.accountsInCollections !== undefined && (
        <div style={{ fontSize: '0.75rem', color: '#7f1d1d', marginTop: '4px' }}>
          {data.accountsInCollections} accounts
        </div>
      )}
      {data.totalDebt !== undefined && (
        <div style={{ fontSize: '0.75rem', color: '#7f1d1d' }}>
          ${Math.round(data.totalDebt / 1000)}K debt
        </div>
      )}
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
