import { ValidationError } from '../errors/AppError';
import type { BookingRepository } from '../repositories/bookingRepository';
import type { EventRepository } from '../repositories/eventRepository';
import type { Booking, BookingWithEvent } from '../types/booking';
import type { Event } from '../types/event';
import type { EventService } from './eventService';

/** Runs the given function inside a single database transaction. */
export type Transaction = <T>(work: () => T) => T;

/** Rounds to paise so totals like 3 x 33.33 don't come out as 99.98999. */
const roundMoney = (amount: number) => Math.round(amount * 100) / 100;

export class BookingService {
  constructor(
    private readonly bookings: BookingRepository,
    private readonly events: EventRepository,
    private readonly eventService: EventService,
    private readonly transaction: Transaction,
    private readonly now: () => Date,
  ) {}

  book(userId: number, eventId: number, tickets: number): Booking {
    const event = this.eventService.getById(eventId);
    this.assertNotStarted(event, 'booked');
    this.assertEnoughSeats(event, tickets);

    return this.transaction(() => {
      if (!this.events.takeSeats(eventId, tickets)) {
        // Someone else took the seats between our check and this update.
        this.assertEnoughSeats(this.eventService.getById(eventId), tickets);
      }
      return this.bookings.create({
        userId,
        eventId,
        tickets,
        totalPrice: roundMoney(event.price * tickets),
        bookedAt: this.now().toISOString(),
      });
    });
  }

  listForUser(userId: number): BookingWithEvent[] {
    return this.bookings.findByUser(userId);
  }

  private assertNotStarted(event: Event, action: string) {
    if (new Date(event.dateTime) <= this.now()) {
      throw new ValidationError(`This event has already started and can no longer be ${action}`);
    }
  }

  private assertEnoughSeats(event: Event, tickets: number) {
    if (event.seatsAvailable === 0) {
      throw new ValidationError('This event is sold out');
    }
    if (tickets > event.seatsAvailable) {
      const seats = event.seatsAvailable === 1 ? '1 seat is' : `${event.seatsAvailable} seats are`;
      throw new ValidationError(`Only ${seats} available for this event`);
    }
  }
}
