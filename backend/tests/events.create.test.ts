import request from 'supertest';
import { adminToken, bearer, buildTestApp, userToken } from './helpers';
import { eventPayload } from './fixtures';

describe('POST /api/events', () => {
  it('lets an admin create an event and returns it with an id', async () => {
    const { app, db } = buildTestApp();
    const token = await adminToken(app, db);

    const res = await request(app).post('/api/events').set(bearer(token)).send(eventPayload());

    expect(res.status).toBe(201);
    expect(res.body.event).toMatchObject(eventPayload());
    expect(res.body.event.id).toEqual(expect.any(Number));
  });

  it('forbids regular users from creating events', async () => {
    const { app } = buildTestApp();
    const token = await userToken(app);

    const res = await request(app).post('/api/events').set(bearer(token)).send(eventPayload());

    expect(res.status).toBe(403);
  });

  it.each([
    ['missing name', { name: '' }, /name/i],
    ['unknown category', { category: 'party' }, /category/i],
    ['negative price', { price: -1 }, /price/i],
    ['fractional seats', { seatsAvailable: 2.5 }, /seats/i],
    ['negative seats', { seatsAvailable: -5 }, /seats/i],
    ['invalid date', { dateTime: 'next friday' }, /date/i],
  ])('rejects %s with 400', async (_label, override, message) => {
    const { app, db } = buildTestApp();
    const token = await adminToken(app, db);

    const res = await request(app).post('/api/events').set(bearer(token)).send(eventPayload(override));

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(message);
  });
});

describe('unique event code', () => {
  it('rejects a second event with the same code', async () => {
    const { app, db } = buildTestApp();
    const token = await adminToken(app, db);
    await request(app).post('/api/events').set(bearer(token)).send(eventPayload());

    const res = await request(app)
      .post('/api/events')
      .set(bearer(token))
      .send(eventPayload({ name: 'A different show' }));

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/event code .* already exists/i);
  });

  it('treats codes case-insensitively', async () => {
    const { app, db } = buildTestApp();
    const token = await adminToken(app, db);
    await request(app).post('/api/events').set(bearer(token)).send(eventPayload({ code: 'ABC-1' }));

    const res = await request(app).post('/api/events').set(bearer(token)).send(eventPayload({ code: 'abc-1' }));

    expect(res.status).toBe(409);
  });
});
