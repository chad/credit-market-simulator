export function FlowLegend() {
  return (
    <div style={{
      padding: '16px',
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      minWidth: '220px',
      maxHeight: '90vh',
      overflowY: 'auto'
    }}>
      <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#111827', fontWeight: 700 }}>
        Complete Credit System
      </h4>

      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', marginBottom: '8px', textTransform: 'uppercase' }}>
          Core Participants
        </div>
        <LegendItem icon="👥" color="#3b82f6" label="Borrowers (500)" />
        <LegendItem icon="🏦" color="#10b981" label="Lenders (3)" />
        <LegendItem icon="💼" color="#14b8a6" label="Servicers" />
        <LegendItem icon="📊" color="#8b5cf6" label="Credit Bureau" />
      </div>

      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', marginBottom: '8px', textTransform: 'uppercase' }}>
          Secondary Market
        </div>
        <LegendItem icon="📦" color="#f59e0b" label="Securitizer/SPV" />
        <LegendItem icon="⭐" color="#7c3aed" label="Rating Agencies" />
        <LegendItem icon="💰" color="#ec4899" label="Investors (5)" />
      </div>

      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', marginBottom: '8px', textTransform: 'uppercase' }}>
          Infrastructure
        </div>
        <LegendItem icon="💳" color="#0891b2" label="Payment Processor" />
        <LegendItem icon="🚨" color="#dc2626" label="Collections" />
        <LegendItem icon="⚖️" color="#1e40af" label="Regulators" />
      </div>

      <div>
        <div style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', marginBottom: '8px', textTransform: 'uppercase' }}>
          Flow Types
        </div>
        <FlowItem color="#10b981" label="Loans & Payments" solid />
        <FlowItem color="#22c55e" label="Capital Loop" solid thick />
        <FlowItem color="#8b5cf6" label="Credit Info" dashed />
        <FlowItem color="#1e40af" label="Oversight" dashed light />
      </div>
    </div>
  );
}

function LegendItem({ icon, color, label }: { icon: string; color: string; label: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
      <div style={{
        width: '24px',
        height: '24px',
        borderRadius: '4px',
        backgroundColor: color,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '12px'
      }}>
        {icon}
      </div>
      <span style={{ fontSize: '12px', color: '#374151' }}>{label}</span>
    </div>
  );
}

function FlowItem({ color, label, solid, dashed, thick, light }: { color: string; label: string; solid?: boolean; dashed?: boolean; thick?: boolean; light?: boolean }) {
  const height = thick ? '4px' : '2px';
  const opacity = light ? 0.4 : 1;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
      <div style={{ width: '32px', display: 'flex', alignItems: 'center' }}>
        <div style={{
          height,
          width: '100%',
          backgroundColor: solid ? color : 'transparent',
          borderTop: dashed ? `${height} dashed ${color}` : 'none',
          opacity
        }} />
      </div>
      <span style={{ fontSize: '12px', color: '#374151' }}>{label}</span>
    </div>
  );
}
