export function FlowLegend() {
  return (
    <div style={{
      padding: '16px',
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      minWidth: '200px'
    }}>
      <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#111827' }}>Legend</h4>

      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', marginBottom: '8px' }}>
          Participants
        </div>
        <LegendItem icon="👥" color="#3b82f6" label="Borrowers" />
        <LegendItem icon="🏦" color="#10b981" label="Lenders" />
        <LegendItem icon="💼" color="#14b8a6" label="Servicers" />
        <LegendItem icon="📊" color="#8b5cf6" label="Bureau" />
        <LegendItem icon="📦" color="#f59e0b" label="Securitizer" />
        <LegendItem icon="💰" color="#ec4899" label="Investors" />
        <LegendItem icon="⚖️" color="#1e40af" label="Regulator" />
      </div>

      <div>
        <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', marginBottom: '8px' }}>
          Flows
        </div>
        <FlowItem color="#10b981" label="Money Flow" solid />
        <FlowItem color="#8b5cf6" label="Information Flow" dashed />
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

function FlowItem({ color, label, solid, dashed }: { color: string; label: string; solid?: boolean; dashed?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
      <div style={{ width: '32px', display: 'flex', alignItems: 'center' }}>
        <div style={{
          height: '3px',
          width: '100%',
          backgroundColor: solid ? color : 'transparent',
          borderTop: dashed ? `2px dashed ${color}` : 'none'
        }} />
      </div>
      <span style={{ fontSize: '12px', color: '#374151' }}>{label}</span>
    </div>
  );
}
