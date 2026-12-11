import { ConflictError, NotFoundError } from '../errors/AppError';
import type { EventRepository } from '../repositories/eventRepository';
import type { BookingRepository } from '../repositories/bookingRepository';
import type { Transaction } from '../db/database';
import type { Event } from '../types/event';
import type { EventInput, EventSearchInput, EventUpdateInput } from '../validation/eventSchemas';

export class EventService {
  constructor(
    private readonly events: EventRepository,
    private readonly bookings: BookingRepository,
    private readonly transaction: Transaction,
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

  update(id: number, changes: EventUpdateInput): Event {
    this.getById(id);
    if (changes.code !== undefined) this.assertCodeIsFree(changes.code, id);
    return this.events.update(id, changes)!;
  }

  /** Events with confirmed bookings can't be deleted - those bookings must be cancelled first. */
  delete(id: number): void {
    this.getById(id);
    const confirmed = this.bookings.countConfirmedForEvent(id);
    if (confirmed > 0) {
      throw new ConflictError(
        `This event still has ${confirmed} confirmed bookings. Cancel them before deleting the event.`,
      );
    }
    this.transaction(() => {
      this.bookings.deleteForEvent(id);
      this.events.delete(id);
    });
  }

  addSeats(id: number, seats: number): Event {
    this.getById(id);
    this.events.releaseSeats(id, seats);
    return this.getById(id);
  }

  getById(id: number): Event {
    const event = this.events.findById(id);
    if (!event) throw new NotFoundError(`Event ${id} was not found`);
    return event;
  }

  /** Event codes are unique (case-insensitive). `exceptId` lets an event keep its own code on update. */
  private assertCodeIsFree(code: string, exceptId?: number) {
    const existing = this.events.findByCode(code);
    if (existing && existing.id !== exceptId) {
      throw new ConflictError(`An event with event code "${code}" already exists`);
    }
  }
}
