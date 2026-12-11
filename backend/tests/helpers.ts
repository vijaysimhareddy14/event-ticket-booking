import { createApp } from '../src/app';
import { createDatabase } from '../src/db/database';

export const TEST_JWT_SECRET = 'test-secret';

/**
 * Builds a fresh app backed by its own throwaway SQLite database,
 * so every test starts from a clean state.
 */
export function buildTestApp(options: { now?: () => Date } = {}) {
  const db = createDatabase(':memory:');
  const app = createApp({ db, jwtSecret: TEST_JWT_SECRET, now: options.now });
  return { app, db };
}
