import type { DB } from '../db/database';
import type { Event, EventCategory } from '../types/event';
import type { EventInput, EventUpdateInput } from '../validation/eventSchemas';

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

export interface EventSearchCriteria {
  /** Only events whose start time is strictly after this ISO timestamp. */
  startsAfter?: string;
  name?: string;
  venue?: string;
  category?: EventCategory;
  from?: string;
  to?: string;
  minPrice?: number;
  maxPrice?: number;
}

/** Escapes % and _ so user input is matched literally inside a LIKE pattern. */
const escapeLike = (value: string) => value.replace(/[\\%_]/g, (char) => `\\${char}`);

const stripUndefined = <T extends object>(obj: T) =>
  Object.fromEntries(Object.entries(obj).filter(([, value]) => value !== undefined)) as Partial<T>;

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

  /** Applies only the fields present in `changes`. */
  update(id: number, changes: EventUpdateInput): Event | undefined {
    const current = this.findById(id);
    if (!current) return undefined;
    const next = { ...current, ...stripUndefined(changes), updatedAt: new Date().toISOString() };
    this.db
      .prepare(
        `UPDATE events
         SET code = @code, name = @name, venue = @venue, category = @category, date_time = @dateTime,
             price = @price, seats_available = @seatsAvailable, updated_at = @updatedAt
         WHERE id = @id`,
      )
      .run(next);
    return this.findById(id);
  }

  /**
   * Atomically takes seats, but only if enough are left.
   * Doing the check inside the UPDATE means two simultaneous bookings can never oversell.
   * Returns true when the seats were taken.
   */
  takeSeats(id: number, seats: number): boolean {
    return (
      this.db
        .prepare('UPDATE events SET seats_available = seats_available - @seats WHERE id = @id AND seats_available >= @seats')
        .run({ id, seats }).changes > 0
    );
  }

  /** Gives seats back or adds new ones. */
  releaseSeats(id: number, seats: number): void {
    this.db
      .prepare('UPDATE events SET seats_available = seats_available + @seats, updated_at = @now WHERE id = @id')
      .run({ id, seats, now: new Date().toISOString() });
  }

  /** Returns true when a row was actually deleted. */
  delete(id: number): boolean {
    return this.db.prepare('DELETE FROM events WHERE id = ?').run(id).changes > 0;
  }

  findById(id: number): Event | undefined {
    const row = this.db.prepare('SELECT * FROM events WHERE id = ?').get(id) as EventRow | undefined;
    return row && toEvent(row);
  }

  /**
   * Finds events matching every given criterion, soonest first.
   * Text filters are partial, case-insensitive matches; ranges are inclusive.
   */
  search(criteria: EventSearchCriteria): Event[] {
    const where: string[] = [];
    const params: Record<string, string | number> = {};

    if (criteria.startsAfter) {
      where.push('date_time > @startsAfter');
      params.startsAfter = criteria.startsAfter;
    }
    if (criteria.name) {
      where.push("name LIKE @name ESCAPE '\\'");
      params.name = `%${escapeLike(criteria.name)}%`;
    }
    if (criteria.venue) {
      where.push("venue LIKE @venue ESCAPE '\\'");
      params.venue = `%${escapeLike(criteria.venue)}%`;
    }
    if (criteria.category) {
      where.push('category = @category');
      params.category = criteria.category;
    }
    if (criteria.from) {
      where.push('date_time >= @from');
      params.from = criteria.from;
    }
    if (criteria.to) {
      where.push('date_time <= @to');
      params.to = criteria.to;
    }
    if (criteria.minPrice !== undefined) {
      where.push('price >= @minPrice');
      params.minPrice = criteria.minPrice;
    }
    if (criteria.maxPrice !== undefined) {
      where.push('price <= @maxPrice');
      params.maxPrice = criteria.maxPrice;
    }

    const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const rows = this.db
      .prepare(`SELECT * FROM events ${whereClause} ORDER BY date_time ASC, id ASC`)
      .all(params) as EventRow[];
    return rows.map(toEvent);
  }

  findByCode(code: string): Event | undefined {
    const row = this.db.prepare('SELECT * FROM events WHERE code = ?').get(code) as EventRow | undefined;
    return row && toEvent(row);
  }
}
