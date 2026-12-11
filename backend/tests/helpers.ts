import bcrypt from 'bcryptjs';
import request from 'supertest';
import type { Express } from 'express';
import { createApp } from '../src/app';
import { createDatabase, type DB } from '../src/db/database';
import { UserRepository } from '../src/repositories/userRepository';

export const TEST_JWT_SECRET = 'test-secret';

/** A fixed "current time" so date-based rules behave the same on every run. */
export const NOW = new Date('2027-01-01T10:00:00.000Z');

/**
 * Builds a fresh app backed by its own throwaway SQLite database,
 * so every test starts from a clean state.
 */
export function buildTestApp(options: { now?: () => Date } = {}) {
  const db = createDatabase(':memory:');
  const app = createApp({ db, jwtSecret: TEST_JWT_SECRET, now: options.now ?? (() => NOW) });
  return { app, db };
}

/** Registers a regular user and returns their bearer token. */
export async function userToken(app: Express, email = 'user@test.com'): Promise<string> {
  await request(app).post('/api/auth/register').send({ name: 'Test User', email, password: 'secret123' });
  const res = await request(app).post('/api/auth/login').send({ email, password: 'secret123' });
  return res.body.token;
}

/** Inserts an admin straight into the database (there is no public admin sign-up) and logs in. */
export async function adminToken(app: Express, db: DB): Promise<string> {
  const passwordHash = await bcrypt.hash('admin123', 4);
  new UserRepository(db).create({ name: 'Admin', email: 'admin@test.com', passwordHash, role: 'admin' });
  const res = await request(app).post('/api/auth/login').send({ email: 'admin@test.com', password: 'admin123' });
  return res.body.token;
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
