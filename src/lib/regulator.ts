import { RegulatoryEvent } from './types';

export class Regulator {
  events: RegulatoryEvent[] = [];

  log(e: RegulatoryEvent): void {
    this.events.push(e);
  }

  getEvents(limit?: number): RegulatoryEvent[] {
    if (limit) {
      return this.events.slice(-limit);
    }
    return [...this.events];
  }

  clear(): void {
    this.events = [];
  }
}
