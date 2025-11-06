import { MarketSim } from '../lib/marketSim';
import { formatMoney } from '../lib/utils';

interface EventLogProps {
  sim: MarketSim;
}

export function EventLog({ sim }: EventLogProps) {
  const events = sim.getState().recentEvents;

  if (events.length === 0) {
    return (
      <p style={{ color: '#666', fontStyle: 'italic' }}>
        No events yet. Events will appear here as the simulation progresses.
      </p>
    );
  }

  const formatEvent = (event: typeof events[0]) => {
    switch (event.type) {
      case 'CreditApplied':
        return 'Applied for credit';

      case 'CreditDecisioned':
        return event.approved
          ? `Credit approved at ${(event.apr * 100).toFixed(1)}% APR`
          : 'Credit application denied';

      case 'FundsDisbursed':
        return `Funds disbursed: ${formatMoney(event.amount)} (fee: ${formatMoney(event.feesTaken)})`;

      case 'PaymentPosted':
        return `Payment posted: ${formatMoney(event.amount)} (${formatMoney(event.interest)} interest, ${formatMoney(event.principal)} principal)`;

      case 'DelinquencyUpdated':
        return `Account status changed to ${event.status}`;

      case 'BureauUpdated':
        return `Credit score updated to ${event.score}`;

      case 'BureauReportReady':
        return `Bureau report ready for month ${event.scheduledMonth}`;

      default:
        return event.type;
    }
  };

  return (
    <div className="event-log">
      {events.slice().reverse().map((event, idx) => (
        <div key={idx} className="event-item">
          <div className="event-type">{event.type}</div>
          <div>{formatEvent(event)}</div>
        </div>
      ))}
    </div>
  );
}
