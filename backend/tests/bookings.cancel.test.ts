import request from 'supertest';
import { adminToken, bearer, buildTestApp, NOW, userToken } from './helpers';
import { eventPayload } from './fixtures';
import { EventRepository } from '../src/repositories/eventRepository';

/** One event with 10 seats, and a booking of 3 tickets by "owner". */
async function setup() {
  let now = NOW;
  const { app, db } = buildTestApp({ now: () => now });
  const admin = await adminToken(app, db);
  const { body } = await request(app).post('/api/events').set(bearer(admin)).send(eventPayload({ seatsAvailable: 10 }));
  const owner = await userToken(app, 'owner@test.com');
  const booked = await request(app).post(`/api/events/${body.event.id}/book`).set(bearer(owner)).send({ tickets: 3 });
  return {
    app,
    admin,
    owner,
    event: body.event,
    booking: booked.body.booking,
    seatsLeft: () => new EventRepository(db).findById(body.event.id)!.seatsAvailable,
    setNow: (date: string) => (now = new Date(date)),
  };
}

describe('POST /api/bookings/:id/cancel', () => {
  it('cancels the booking and returns its tickets to the event', async () => {
    const { app, owner, booking, seatsLeft } = await setup();
    expect(seatsLeft()).toBe(7);

    const res = await request(app).post(`/api/bookings/${booking.id}/cancel`).set(bearer(owner));

    expect(res.status).toBe(200);
    expect(res.body.booking).toMatchObject({ id: booking.id, status: 'cancelled' });
    expect(res.body.booking.cancelledAt).toBe(NOW.toISOString());
    expect(seatsLeft()).toBe(10);
  });

  it('shows the cancellation in My Bookings', async () => {
    const { app, owner, booking } = await setup();
    await request(app).post(`/api/bookings/${booking.id}/cancel`).set(bearer(owner));
    const res = await request(app).get('/api/bookings/me').set(bearer(owner));
    expect(res.body.bookings[0].status).toBe('cancelled');
  });

  it('refuses to cancel the same booking twice and does not return seats again', async () => {
    const { app, owner, booking, seatsLeft } = await setup();
    await request(app).post(`/api/bookings/${booking.id}/cancel`).set(bearer(owner));

    const res = await request(app).post(`/api/bookings/${booking.id}/cancel`).set(bearer(owner));

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already cancelled/i);
    expect(seatsLeft()).toBe(10);
  });

  it("does not let another user cancel someone else's booking", async () => {
    const { app, booking, seatsLeft } = await setup();
    const stranger = await userToken(app, 'stranger@test.com');

    const res = await request(app).post(`/api/bookings/${booking.id}/cancel`).set(bearer(stranger));

    expect(res.status).toBe(403);
    expect(seatsLeft()).toBe(7);
  });

  it("does not let an admin cancel a user's booking", async () => {
    const { app, admin, booking } = await setup();
    const res = await request(app).post(`/api/bookings/${booking.id}/cancel`).set(bearer(admin));
    expect(res.status).toBe(403);
  });

  it('refuses to cancel once the event has started', async () => {
    const { app, owner, booking, event, seatsLeft, setNow } = await setup();
    setNow(event.dateTime);

    const res = await request(app).post(`/api/bookings/${booking.id}/cancel`).set(bearer(owner));

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/already started/i);
    expect(seatsLeft()).toBe(7);
  });

  it('returns 404 for an unknown booking', async () => {
    const { app, owner } = await setup();
    expect((await request(app).post('/api/bookings/9999/cancel').set(bearer(owner))).status).toBe(404);
  });
});

describe('deleting an event that has bookings', () => {
  it('is refused while confirmed bookings exist', async () => {
    const { app, admin, event } = await setup();
    const res = await request(app).delete(`/api/events/${event.id}`).set(bearer(admin));
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/confirmed bookings/i);
  });

  it('is allowed once every booking is cancelled', async () => {
    const { app, admin, owner, event, booking } = await setup();
    await request(app).post(`/api/bookings/${booking.id}/cancel`).set(bearer(owner));
    const res = await request(app).delete(`/api/events/${event.id}`).set(bearer(admin));
    expect(res.status).toBe(204);
  });
});
