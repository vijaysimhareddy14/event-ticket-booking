import request from 'supertest';
import { adminToken, bearer, buildTestApp, NOW, userToken } from './helpers';
import { eventPayload } from './fixtures';
import type { DB } from '../src/db/database';
import { EventRepository } from '../src/repositories/eventRepository';

/** An app with one event (₹2500, 100 seats on 2027-02-14), an admin and a regular user. */
async function setup(options: { now?: () => Date; event?: Record<string, unknown> } = {}) {
  const { app, db } = buildTestApp({ now: options.now });
  const admin = await adminToken(app, db);
  const created = await request(app).post('/api/events').set(bearer(admin)).send(eventPayload(options.event));
  const user = await userToken(app);
  return { app, db, admin, user, event: created.body.event };
}

/** Reads the seat count straight from the database, so it works even after the event has started. */
function seatsLeft(db: DB, eventId: number) {
  return new EventRepository(db).findById(eventId)?.seatsAvailable;
}

describe('POST /api/events/:id/book', () => {
  it('books tickets, stores the booking and reduces the seats', async () => {
    const { app, db, user, event } = await setup();

    const res = await request(app).post(`/api/events/${event.id}/book`).set(bearer(user)).send({ tickets: 2 });

    expect(res.status).toBe(201);
    expect(res.body.booking).toMatchObject({
      eventId: event.id,
      tickets: 2,
      totalPrice: 5000,
      status: 'confirmed',
      bookedAt: NOW.toISOString(),
    });
    expect(res.body.booking.id).toEqual(expect.any(Number));
    expect(res.body.booking.userId).toEqual(expect.any(Number));
    expect(seatsLeft(db, event.id)).toBe(98);
  });

  it('allows booking every remaining seat', async () => {
    const { app, db, user, event } = await setup({ event: { seatsAvailable: 3 } });
    const res = await request(app).post(`/api/events/${event.id}/book`).set(bearer(user)).send({ tickets: 3 });
    expect(res.status).toBe(201);
    expect(seatsLeft(db, event.id)).toBe(0);
  });

  it('keeps the price paid even if the ticket price changes later', async () => {
    const { app, admin, user, event } = await setup();
    const booked = await request(app).post(`/api/events/${event.id}/book`).set(bearer(user)).send({ tickets: 2 });

    await request(app).put(`/api/events/${event.id}`).set(bearer(admin)).send({ price: 9999 });
    const mine = await request(app).get('/api/bookings/me').set(bearer(user));

    expect(booked.body.booking.totalPrice).toBe(5000);
    expect(mine.body.bookings[0].totalPrice).toBe(5000);
  });

  it.each([
    ['zero tickets', { tickets: 0 }],
    ['negative tickets', { tickets: -2 }],
    ['fractional tickets', { tickets: 1.5 }],
    ['tickets as a string', { tickets: '2' }],
    ['missing tickets', {}],
  ])('rejects %s with 400 and leaves the seats unchanged', async (_label, body) => {
    const { app, db, user, event } = await setup();

    const res = await request(app).post(`/api/events/${event.id}/book`).set(bearer(user)).send(body);

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/tickets/i);
    expect(seatsLeft(db, event.id)).toBe(100);
  });

  it('rejects more tickets than seats available and leaves the seats unchanged', async () => {
    const { app, db, user, event } = await setup({ event: { seatsAvailable: 5 } });

    const res = await request(app).post(`/api/events/${event.id}/book`).set(bearer(user)).send({ tickets: 6 });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/only 5 seats/i);
    expect(seatsLeft(db, event.id)).toBe(5);
  });

  it('rejects booking a sold-out event', async () => {
    const { app, user, event } = await setup({ event: { seatsAvailable: 0 } });
    const res = await request(app).post(`/api/events/${event.id}/book`).set(bearer(user)).send({ tickets: 1 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/sold out/i);
  });

  it('rejects booking an event that has already started', async () => {
    let now = NOW;
    const { app, user, event } = await setup({ now: () => now });
    now = new Date('2027-02-14T19:30:00.000Z'); // the exact start time

    const res = await request(app).post(`/api/events/${event.id}/book`).set(bearer(user)).send({ tickets: 1 });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/already started/i);
  });

  it('returns 404 for an unknown event', async () => {
    const { app, user } = await setup();
    const res = await request(app).post('/api/events/9999/book').set(bearer(user)).send({ tickets: 1 });
    expect(res.status).toBe(404);
  });

  it('requires a logged-in user', async () => {
    const { app, event } = await setup();
    const res = await request(app).post(`/api/events/${event.id}/book`).send({ tickets: 1 });
    expect(res.status).toBe(401);
  });
});
