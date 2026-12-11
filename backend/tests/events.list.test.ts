import request from 'supertest';
import type { Express } from 'express';
import { adminToken, bearer, buildTestApp, userToken } from './helpers';
import { eventPayload } from './fixtures';

async function seed(app: Express, token: string, events: Record<string, unknown>[]) {
  for (const event of events) {
    await request(app).post('/api/events').set(bearer(token)).send(eventPayload(event));
  }
}

describe('GET /api/events', () => {
  it('lists only upcoming events, soonest first', async () => {
    const { app, db } = buildTestApp(); // "now" is 2027-01-01T10:00Z
    await seed(app, await adminToken(app, db), [
      { code: 'LATER', dateTime: '2027-03-01T10:00:00Z' },
      { code: 'PAST', dateTime: '2026-12-25T10:00:00Z' },
      { code: 'SOON', dateTime: '2027-01-05T10:00:00Z' },
    ]);

    const res = await request(app).get('/api/events').set(bearer(await userToken(app)));

    expect(res.status).toBe(200);
    expect(res.body.events.map((e: { code: string }) => e.code)).toEqual(['SOON', 'LATER']);
  });

  it('returns an empty list when there are no events', async () => {
    const { app } = buildTestApp();
    const res = await request(app).get('/api/events').set(bearer(await userToken(app)));
    expect(res.body.events).toEqual([]);
  });
});
