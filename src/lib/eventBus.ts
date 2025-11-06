import { DomainEvent } from './types';

// Re-export DomainEvent for convenience
export type { DomainEvent } from './types';

export class EventBus {
  private queue: { deliverAtMonth: number; event: DomainEvent }[] = [];
  private handlers: ((e: DomainEvent) => void)[] = [];
  private history: DomainEvent[] = [];

  subscribe(fn: (e: DomainEvent) => void): void {
    this.handlers.push(fn);
  }

  schedule(event: DomainEvent, deliverAtMonth: number): void {
    this.queue.push({ deliverAtMonth, event });
  }

  tick(currentMonth: number): void {
    const due = this.queue.filter(x => x.deliverAtMonth <= currentMonth);
    this.queue = this.queue.filter(x => x.deliverAtMonth > currentMonth);

    for (const { event } of due) {
      this.history.push(event);
      for (const h of this.handlers) {
        h(event);
      }
    }
  }

  getHistory(limit?: number): DomainEvent[] {
    if (limit) {
      return this.history.slice(-limit);
    }
    return [...this.history];
  }

  clearHistory(): void {
    this.history = [];
  }
}
