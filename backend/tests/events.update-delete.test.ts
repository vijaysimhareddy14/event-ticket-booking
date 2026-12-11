import request from 'supertest';
import { adminToken, bearer, buildTestApp, userToken } from './helpers';
import { eventPayload } from './fixtures';

async function appWithEvent() {
  const { app, db } = buildTestApp();
  const admin = await adminToken(app, db);
  const created = await request(app).post('/api/events').set(bearer(admin)).send(eventPayload());
  return { app, db, admin, event: created.body.event };
}

describe('PUT /api/events/:id', () => {
  it('lets an admin update some of the details', async () => {
    const { app, admin, event } = await appWithEvent();

    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set(bearer(admin))
      .send({ name: 'Coldplay - Music of the Spheres', price: 3000 });

    expect(res.status).toBe(200);
    expect(res.body.event).toMatchObject({ id: event.id, name: 'Coldplay - Music of the Spheres', price: 3000, venue: event.venue });
  });

  it('lets an event keep its own code', async () => {
    const { app, admin, event } = await appWithEvent();
    const res = await request(app).put(`/api/events/${event.id}`).set(bearer(admin)).send({ code: event.code });
    expect(res.status).toBe(200);
  });

  it("rejects changing the code to another event's code", async () => {
    const { app, admin, event } = await appWithEvent();
    await request(app).post('/api/events').set(bearer(admin)).send(eventPayload({ code: 'TAKEN' }));

    const res = await request(app).put(`/api/events/${event.id}`).set(bearer(admin)).send({ code: 'taken' });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/event code .* already exists/i);
  });

  it('validates the fields being changed', async () => {
    const { app, admin, event } = await appWithEvent();
    const res = await request(app).put(`/api/events/${event.id}`).set(bearer(admin)).send({ price: -10 });
    expect(res.status).toBe(400);
  });

  it('rejects an empty update', async () => {
    const { app, admin, event } = await appWithEvent();
    const res = await request(app).put(`/api/events/${event.id}`).set(bearer(admin)).send({});
    expect(res.status).toBe(400);
  });

  it('returns 404 for an unknown event', async () => {
    const { app, admin } = await appWithEvent();
    const res = await request(app).put('/api/events/9999').set(bearer(admin)).send({ name: 'x' });
    expect(res.status).toBe(404);
  });

  it('forbids regular users', async () => {
    const { app, event } = await appWithEvent();
    const res = await request(app).put(`/api/events/${event.id}`).set(bearer(await userToken(app))).send({ name: 'x' });
    expect(res.status).toBe(403);
  });
});

describe('DELETE /api/events/:id', () => {
  it('lets an admin delete an event', async () => {
    const { app, admin, event } = await appWithEvent();

    const res = await request(app).delete(`/api/events/${event.id}`).set(bearer(admin));

    expect(res.status).toBe(204);
    const list = await request(app).get('/api/events').set(bearer(admin));
    expect(list.body.events).toEqual([]);
  });

  it('returns 404 for an unknown event', async () => {
    const { app, admin } = await appWithEvent();
    expect((await request(app).delete('/api/events/9999').set(bearer(admin))).status).toBe(404);
  });

  it('returns 400 for an id that is not a number', async () => {
    const { app, admin } = await appWithEvent();
    expect((await request(app).delete('/api/events/abc').set(bearer(admin))).status).toBe(400);
  });

  it('forbids regular users', async () => {
    const { app, event } = await appWithEvent();
    const res = await request(app).delete(`/api/events/${event.id}`).set(bearer(await userToken(app)));
    expect(res.status).toBe(403);
  });
});
