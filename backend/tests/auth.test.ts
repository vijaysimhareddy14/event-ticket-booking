import request from 'supertest';
import { buildTestApp } from './helpers';

describe('POST /api/auth/register', () => {
  it('creates a user and returns 201 without exposing the password', async () => {
    const { app } = buildTestApp();

    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Jay', email: 'jay@test.com', password: 'secret123' });

    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ name: 'Jay', email: 'jay@test.com', role: 'user' });
    expect(res.body.user.id).toBeDefined();
    expect(res.body.user.password).toBeUndefined();
    expect(res.body.user.passwordHash).toBeUndefined();
  });
});
