import request from 'supertest';
import jwt from 'jsonwebtoken';
import { bearer, buildTestApp, userToken } from './helpers';

describe('protected routes', () => {
  it('reject requests without a token', async () => {
    const { app } = buildTestApp();
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(401);
  });

  it('reject a token signed with a different secret', async () => {
    const { app } = buildTestApp();
    const forged = jwt.sign({ role: 'admin' }, 'some-other-secret', { subject: '1' });
    const res = await request(app).get('/api/events').set(bearer(forged));
    expect(res.status).toBe(401);
  });

  it('reject a malformed Authorization header', async () => {
    const { app } = buildTestApp();
    const res = await request(app).get('/api/events').set('Authorization', 'Token abc');
    expect(res.status).toBe(401);
  });

  it('allow requests with a valid token', async () => {
    const { app } = buildTestApp();
    const token = await userToken(app);
    const res = await request(app).get('/api/events').set(bearer(token));
    expect(res.status).toBe(200);
  });
});
