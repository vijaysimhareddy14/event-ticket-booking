import type { DB } from '../db/database';
import type { Event, EventCategory } from '../types/event';
import type { EventInput } from '../validation/eventSchemas';

interface EventRow {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  date_time: string;
  price: number;
  seats_available: number;
  created_at: string;
  updated_at: string;
}

const toEvent = (row: EventRow): Event => ({
  id: row.id,
  code: row.code,
  name: row.name,
  venue: row.venue,
  category: row.category,
  dateTime: row.date_time,
  price: row.price,
  seatsAvailable: row.seats_available,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export class EventRepository {
  constructor(private readonly db: DB) {}

  create(input: EventInput): Event {
    const now = new Date().toISOString();
    const result = this.db
      .prepare(
        `INSERT INTO events (code, name, venue, category, date_time, price, seats_available, created_at, updated_at)
         VALUES (@code, @name, @venue, @category, @dateTime, @price, @seatsAvailable, @now, @now)`,
      )
      .run({ ...input, now });
    return this.findById(Number(result.lastInsertRowid))!;
  }

  findById(id: number): Event | undefined {
    const row = this.db.prepare('SELECT * FROM events WHERE id = ?').get(id) as EventRow | undefined;
    return row && toEvent(row);
  }

  /** Events that start after `afterIso`, soonest first. */
  findUpcoming(afterIso: string): Event[] {
    const rows = this.db
      .prepare('SELECT * FROM events WHERE date_time > ? ORDER BY date_time ASC, id ASC')
      .all(afterIso) as EventRow[];
    return rows.map(toEvent);
  }

  findByCode(code: string): Event | undefined {
    const row = this.db.prepare('SELECT * FROM events WHERE code = ?').get(code) as EventRow | undefined;
    return row && toEvent(row);
  }
}
