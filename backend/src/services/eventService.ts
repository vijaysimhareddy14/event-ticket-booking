import { ConflictError } from '../errors/AppError';
import type { EventRepository } from '../repositories/eventRepository';
import type { Event } from '../types/event';
import type { EventInput, EventSearchInput } from '../validation/eventSchemas';

export class EventService {
  constructor(
    private readonly events: EventRepository,
    private readonly now: () => Date,
  ) {}

  listUpcoming(): Event[] {
    return this.events.search({ startsAfter: this.now().toISOString() });
  }

  /** Searches upcoming events only - events that have started can no longer be booked. */
  search(filters: EventSearchInput): Event[] {
    return this.events.search({ ...filters, startsAfter: this.now().toISOString() });
  }

  create(input: EventInput): Event {
    this.assertCodeIsFree(input.code);
    return this.events.create(input);
  }

  /** Event codes are unique (case-insensitive). `exceptId` lets an event keep its own code on update. */
  private assertCodeIsFree(code: string, exceptId?: number) {
    const existing = this.events.findByCode(code);
    if (existing && existing.id !== exceptId) {
      throw new ConflictError(`An event with event code "${code}" already exists`);
    }
  }
}
