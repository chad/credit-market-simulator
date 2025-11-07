import { Handle, Position } from '@xyflow/react';

interface RatingAgencyNodeData {
  name: string;
  securitiesRated?: number;
}

export function RatingAgencyNode({ data }: { data: RatingAgencyNodeData }) {
  return (
    <div
      style={{
        padding: '12px 16px',
        borderRadius: '8px',
        border: '2px solid #7c3aed',
        background: 'linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%)',
        minWidth: '180px',
        boxShadow: '0 4px 6px rgba(124, 58, 237, 0.2)',
      }}
    >
      <Handle type="target" position={Position.Left} />
      <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>⭐</div>
      <div style={{ fontWeight: 'bold', fontSize: '0.95rem', color: '#5b21b6' }}>
        {data.name}
      </div>
      <div style={{ fontSize: '0.7rem', color: '#6b21a8', marginTop: '2px' }}>
        Moody's, S&P, Fitch
      </div>
      {data.securitiesRated !== undefined && (
        <div style={{ fontSize: '0.75rem', color: '#6b21a8', marginTop: '4px' }}>
          {data.securitiesRated} securities rated
        </div>
      )}
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
