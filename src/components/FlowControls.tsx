interface FlowControlsProps {
  isAnimating: boolean;
  showMoneyFlows: boolean;
  showInfoFlows: boolean;
  onToggleAnimation: () => void;
  onToggleMoneyFlows: () => void;
  onToggleInfoFlows: () => void;
}

export function FlowControls({
  isAnimating,
  showMoneyFlows,
  showInfoFlows,
  onToggleAnimation,
  onToggleMoneyFlows,
  onToggleInfoFlows,
}: FlowControlsProps) {
  return (
    <div style={{
      padding: '16px',
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      minWidth: '200px'
    }}>
      <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#111827' }}>Flow Controls</h4>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <ControlButton
          active={isAnimating}
          onClick={onToggleAnimation}
          label={isAnimating ? '⏸ Pause' : '▶ Play'}
          color="#3b82f6"
        />

        <ControlButton
          active={showMoneyFlows}
          onClick={onToggleMoneyFlows}
          label="💵 Money Flows"
          color="#10b981"
        />

        <ControlButton
          active={showInfoFlows}
          onClick={onToggleInfoFlows}
          label="📄 Info Flows"
          color="#8b5cf6"
        />
      </div>
    </div>
  );
}

function ControlButton({
  active,
  onClick,
  label,
  color,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  color: string;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '8px 12px',
        backgroundColor: active ? color : '#f3f4f6',
        color: active ? 'white' : '#6b7280',
        border: `2px solid ${active ? color : '#e5e7eb'}`,
        borderRadius: '6px',
        fontSize: '13px',
        fontWeight: 600,
        cursor: 'pointer',
        transition: 'all 0.2s',
        textAlign: 'left',
      }}
    >
      {label}
    </button>
  );
}
