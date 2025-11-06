interface Props {
  enabled: boolean;
  onToggle: () => void;
}

export function SecuritizationControls({ enabled, onToggle }: Props) {
  return (
    <div style={{
      padding: '20px',
      backgroundColor: '#ffffff',
      borderRadius: '8px',
      border: '1px solid #e5e7eb',
      marginBottom: '24px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h4 style={{ margin: 0, color: '#111827', fontSize: '16px' }}>
            Securitization System
          </h4>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#6b7280' }}>
            {enabled
              ? 'Every 6 months, eligible loans are packaged into securities and sold to investors'
              : 'Enable to see how loans are packaged and sold to institutional investors'}
          </p>
        </div>
        <button
          onClick={onToggle}
          style={{
            padding: '10px 24px',
            backgroundColor: enabled ? '#dc2626' : '#059669',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'background-color 0.2s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = enabled ? '#b91c1c' : '#047857';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = enabled ? '#dc2626' : '#059669';
          }}
        >
          {enabled ? 'Disable Securitization' : 'Enable Securitization'}
        </button>
      </div>

      {/* Educational Note */}
      {!enabled && (
        <div style={{
          marginTop: '16px',
          padding: '12px',
          backgroundColor: '#fef3c7',
          borderRadius: '6px',
          borderLeft: '4px solid #f59e0b'
        }}>
          <h5 style={{ margin: '0 0 8px 0', color: '#92400e', fontSize: '13px' }}>
            💡 What Happens When You Enable This?
          </h5>
          <ul style={{
            margin: 0,
            paddingLeft: '20px',
            fontSize: '12px',
            color: '#92400e'
          }}>
            <li>Every 6 months, the system packages 20+ seasoned loans into a security (ABS)</li>
            <li>5 different investor types automatically invest based on their strategies</li>
            <li>Borrower payments flow through to investors as interest + principal</li>
            <li>You can see how the 2008 crisis worked: bad loans → bad securities → investor losses</li>
          </ul>
        </div>
      )}
    </div>
  );
}
