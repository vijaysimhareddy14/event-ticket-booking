import request from 'supertest';
import type { Express } from 'express';
import { adminToken, bearer, buildTestApp, userToken } from './helpers';
import { eventPayload } from './fixtures';

/** Three upcoming events with different names, venues, categories, dates and prices. */
async function seededApp() {
  const { app, db } = buildTestApp();
  const admin = await adminToken(app, db);
  const events = [
    { code: 'ROCK', name: 'Rock Night', venue: 'Hitex, Hyderabad', category: 'concert', dateTime: '2027-01-10T18:00:00Z', price: 1500 },
    { code: 'AI-SUMMIT', name: 'AI Summit', venue: 'HICC, Hyderabad', category: 'conference', dateTime: '2027-02-10T09:00:00Z', price: 5000 },
    { code: 'IPL', name: 'IPL Final', venue: 'Wankhede, Mumbai', category: 'sports', dateTime: '2027-03-10T14:00:00Z', price: 3000 },
  ];
  for (const event of events) {
    await request(app).post('/api/events').set(bearer(admin)).send(eventPayload(event));
  }
  return { app, token: await userToken(app) };
}

async function search(app: Express, token: string, query: Record<string, string>) {
  const res = await request(app).get('/api/events/search').query(query).set(bearer(token));
  return { status: res.status, body: res.body, codes: (res.body.events ?? []).map((e: { code: string }) => e.code) };
}

describe('GET /api/events/search', () => {
  it('matches part of the name, ignoring case', async () => {
    const { app, token } = await seededApp();
    expect((await search(app, token, { name: 'summ' })).codes).toEqual(['AI-SUMMIT']);
  });

  it('matches part of the venue', async () => {
    const { app, token } = await seededApp();
    expect((await search(app, token, { venue: 'hyderabad' })).codes).toEqual(['ROCK', 'AI-SUMMIT']);
  });

  it('filters by category', async () => {
    const { app, token } = await seededApp();
    expect((await search(app, token, { category: 'sports' })).codes).toEqual(['IPL']);
  });

  it('filters by an inclusive date range', async () => {
    const { app, token } = await seededApp();
    const { codes } = await search(app, token, { from: '2027-02-01', to: '2027-03-10T14:00:00Z' });
    expect(codes).toEqual(['AI-SUMMIT', 'IPL']);
  });

  it('filters by an inclusive price range', async () => {
    const { app, token } = await seededApp();
    expect((await search(app, token, { minPrice: '1500', maxPrice: '3000' })).codes).toEqual(['ROCK', 'IPL']);
  });

  it('combines filters', async () => {
    const { app, token } = await seededApp();
    expect((await search(app, token, { venue: 'hyderabad', maxPrice: '2000' })).codes).toEqual(['ROCK']);
  });

  it('never returns events that have already started', async () => {
    const { app, db } = buildTestApp();
    const admin = await adminToken(app, db);
    await request(app).post('/api/events').set(bearer(admin)).send(eventPayload({ code: 'OLD', dateTime: '2026-06-01T00:00:00Z' }));
    const { codes } = await search(app, await userToken(app), { name: 'coldplay' });
    expect(codes).toEqual([]);
  });

  it.each([
    [{ category: 'party' }],
    [{ minPrice: 'cheap' }],
    [{ from: 'yesterday' }],
    [{ minPrice: '500', maxPrice: '100' }],
  ])('rejects invalid filters %p with 400', async (query) => {
    const { app, token } = await seededApp();
    expect((await search(app, token, query)).status).toBe(400);
  });
});
