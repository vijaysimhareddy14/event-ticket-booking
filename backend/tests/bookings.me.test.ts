import request from 'supertest';
import { adminToken, bearer, buildTestApp, userToken } from './helpers';
import { eventPayload } from './fixtures';

describe('GET /api/bookings/me', () => {
  it("returns only the logged-in user's bookings, with event details", async () => {
    const { app, db } = buildTestApp();
    const admin = await adminToken(app, db);
    const { body } = await request(app).post('/api/events').set(bearer(admin)).send(eventPayload());
    const alice = await userToken(app, 'alice@test.com');
    const bob = await userToken(app, 'bob@test.com');

    await request(app).post(`/api/events/${body.event.id}/book`).set(bearer(alice)).send({ tickets: 2 });
    await request(app).post(`/api/events/${body.event.id}/book`).set(bearer(bob)).send({ tickets: 1 });

    const res = await request(app).get('/api/bookings/me').set(bearer(alice));

    expect(res.status).toBe(200);
    expect(res.body.bookings).toHaveLength(1);
    expect(res.body.bookings[0]).toMatchObject({
      tickets: 2,
      totalPrice: 5000,
      status: 'confirmed',
      event: { id: body.event.id, name: 'Coldplay Live', venue: 'Gachibowli Stadium, Hyderabad' },
    });
  });

  it('returns an empty list for a user with no bookings', async () => {
    const { app } = buildTestApp();
    const res = await request(app).get('/api/bookings/me').set(bearer(await userToken(app)));
    expect(res.body.bookings).toEqual([]);
  });

  it('requires a logged-in user', async () => {
    const { app } = buildTestApp();
    expect((await request(app).get('/api/bookings/me')).status).toBe(401);
  });
});
