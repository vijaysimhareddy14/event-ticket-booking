import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

export type DB = Database.Database;

/** Runs `work` inside a single database transaction and returns its result. */
export type Transaction = <T>(work: () => T) => T;

export const transactionFor =
  (db: DB): Transaction =>
  (work) =>
    db.transaction(work)();

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    name          TEXT    NOT NULL,
    email         TEXT    NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT    NOT NULL,
    role          TEXT    NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at    TEXT    NOT NULL
  );

  CREATE TABLE IF NOT EXISTS events (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    code            TEXT    NOT NULL UNIQUE COLLATE NOCASE,
    name            TEXT    NOT NULL,
    venue           TEXT    NOT NULL,
    category        TEXT    NOT NULL,
    date_time       TEXT    NOT NULL,
    price           REAL    NOT NULL CHECK (price >= 0),
    seats_available INTEGER NOT NULL CHECK (seats_available >= 0),
    created_at      TEXT    NOT NULL,
    updated_at      TEXT    NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_events_date_time ON events (date_time);

  CREATE TABLE IF NOT EXISTS bookings (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id      INTEGER NOT NULL REFERENCES users (id),
    event_id     INTEGER NOT NULL REFERENCES events (id),
    tickets      INTEGER NOT NULL CHECK (tickets >= 1),
    total_price  REAL    NOT NULL CHECK (total_price >= 0),
    status       TEXT    NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
    booked_at    TEXT    NOT NULL,
    cancelled_at TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings (user_id);
`;

/**
 * Opens (or creates) a SQLite database and makes sure the schema exists.
 * Pass ':memory:' in tests for an isolated, throwaway database.
 */
export function createDatabase(filePath: string): DB {
  if (filePath !== ':memory:') {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
  }
  const db = new Database(filePath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.exec(SCHEMA);
  return db;
}
