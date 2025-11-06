interface SimulationControlsProps {
  month: number;
  isRunning: boolean;
  onStep: () => void;
  onToggleRun: () => void;
  onReset: () => void;
  disabled?: boolean;
}

export function SimulationControls({
  month,
  isRunning,
  onStep,
  onToggleRun,
  onReset,
  disabled = false,
}: SimulationControlsProps) {
  const years = Math.floor(month / 12);
  const months = month % 12;

  return (
    <div>
      <div className="month-display">
        {years > 0 && `${years} year${years > 1 ? 's' : ''} `}
        {months} month{months !== 1 ? 's' : ''}
      </div>

      <div className="controls" style={{ marginTop: '1rem' }}>
        <button
          className="btn btn-primary"
          onClick={onStep}
          disabled={disabled || isRunning}
        >
          Step 1 Month
        </button>

        <button
          className="btn btn-primary"
          onClick={onToggleRun}
          disabled={disabled}
        >
          {isRunning ? 'Pause' : 'Auto Run'}
        </button>

        <button className="btn btn-secondary" onClick={onReset}>
          Reset
        </button>
      </div>

      {!disabled && (
        <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#666' }}>
          Time advances automatically with income and expenses. Loans require monthly payments.
        </p>
      )}
    </div>
  );
}
