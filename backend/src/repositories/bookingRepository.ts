import type { DB } from '../db/database';
import type { Booking, BookingStatus, BookingWithEvent } from '../types/booking';
import type { EventCategory } from '../types/event';

interface BookingRow {
  id: number;
  user_id: number;
  event_id: number;
  tickets: number;
  total_price: number;
  status: BookingStatus;
  booked_at: string;
  cancelled_at: string | null;
}

interface BookingWithEventRow extends BookingRow {
  event_code: string;
  event_name: string;
  event_venue: string;
  event_category: EventCategory;
  event_date_time: string;
}

const toBooking = (row: BookingRow): Booking => ({
  id: row.id,
  userId: row.user_id,
  eventId: row.event_id,
  tickets: row.tickets,
  totalPrice: row.total_price,
  status: row.status,
  bookedAt: row.booked_at,
  cancelledAt: row.cancelled_at,
});

export class BookingRepository {
  constructor(private readonly db: DB) {}

  create(data: { userId: number; eventId: number; tickets: number; totalPrice: number; bookedAt: string }): Booking {
    const result = this.db
      .prepare(
        `INSERT INTO bookings (user_id, event_id, tickets, total_price, status, booked_at)
         VALUES (@userId, @eventId, @tickets, @totalPrice, 'confirmed', @bookedAt)`,
      )
      .run(data);
    return this.findById(Number(result.lastInsertRowid))!;
  }

  findById(id: number): Booking | undefined {
    const row = this.db.prepare('SELECT * FROM bookings WHERE id = ?').get(id) as BookingRow | undefined;
    return row && toBooking(row);
  }

  /** Flips a confirmed booking to cancelled. Returns false if it was not confirmed (already cancelled). */
  markCancelled(id: number, cancelledAt: string): boolean {
    return (
      this.db
        .prepare(
          `UPDATE bookings SET status = 'cancelled', cancelled_at = @cancelledAt
           WHERE id = @id AND status = 'confirmed'`,
        )
        .run({ id, cancelledAt }).changes > 0
    );
  }

  countConfirmedForEvent(eventId: number): number {
    const row = this.db
      .prepare("SELECT COUNT(*) AS count FROM bookings WHERE event_id = ? AND status = 'confirmed'")
      .get(eventId) as { count: number };
    return row.count;
  }

  /** Removes the (cancelled) booking history of an event that is being deleted. */
  deleteForEvent(eventId: number): void {
    this.db.prepare('DELETE FROM bookings WHERE event_id = ?').run(eventId);
  }

  /** A user's bookings with event details, most recent first. */
  findByUser(userId: number): BookingWithEvent[] {
    const rows = this.db
      .prepare(
        `SELECT b.*, e.code AS event_code, e.name AS event_name, e.venue AS event_venue,
                e.category AS event_category, e.date_time AS event_date_time
         FROM bookings b
         JOIN events e ON e.id = b.event_id
         WHERE b.user_id = ?
         ORDER BY b.booked_at DESC, b.id DESC`,
      )
      .all(userId) as BookingWithEventRow[];

    return rows.map((row) => ({
      ...toBooking(row),
      event: {
        id: row.event_id,
        code: row.event_code,
        name: row.event_name,
        venue: row.event_venue,
        category: row.event_category,
        dateTime: row.event_date_time,
      },
    }));
  }
}
