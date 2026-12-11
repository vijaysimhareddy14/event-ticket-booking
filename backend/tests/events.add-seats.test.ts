import request from 'supertest';
import { adminToken, bearer, buildTestApp, userToken } from './helpers';
import { eventPayload } from './fixtures';

async function setup() {
  const { app, db } = buildTestApp();
  const admin = await adminToken(app, db);
  const created = await request(app).post('/api/events').set(bearer(admin)).send(eventPayload({ seatsAvailable: 10 }));
  return { app, admin, event: created.body.event };
}

describe('POST /api/events/:id/add-seats', () => {
  it('lets an admin add seats to an event', async () => {
    const { app, admin, event } = await setup();

    const res = await request(app).post(`/api/events/${event.id}/add-seats`).set(bearer(admin)).send({ seats: 50 });

    expect(res.status).toBe(200);
    expect(res.body.event.seatsAvailable).toBe(60);
  });

  it('makes a sold-out event bookable again', async () => {
    const { app, admin, event } = await setup();
    const user = await userToken(app);
    await request(app).post(`/api/events/${event.id}/book`).set(bearer(user)).send({ tickets: 10 });

    await request(app).post(`/api/events/${event.id}/add-seats`).set(bearer(admin)).send({ seats: 5 });
    const res = await request(app).post(`/api/events/${event.id}/book`).set(bearer(user)).send({ tickets: 5 });

    expect(res.status).toBe(201);
  });

  it.each([[{ seats: 0 }], [{ seats: -5 }], [{ seats: 2.5 }], [{ seats: '10' }], [{}]])(
    'rejects %p with 400',
    async (body) => {
      const { app, admin, event } = await setup();
      const res = await request(app).post(`/api/events/${event.id}/add-seats`).set(bearer(admin)).send(body);
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/seats/i);
    },
  );

  it('returns 404 for an unknown event', async () => {
    const { app, admin } = await setup();
    const res = await request(app).post('/api/events/9999/add-seats').set(bearer(admin)).send({ seats: 5 });
    expect(res.status).toBe(404);
  });

  it('forbids regular users', async () => {
    const { app, event } = await setup();
    const res = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set(bearer(await userToken(app)))
      .send({ seats: 5 });
    expect(res.status).toBe(403);
  });
});
