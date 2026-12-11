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

describe('POST /api/auth/register - validation', () => {
  it('rejects a second registration with the same email (case-insensitive)', async () => {
    const { app } = buildTestApp();
    await request(app).post('/api/auth/register').send({ name: 'Jay', email: 'jay@test.com', password: 'secret123' });

    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Other', email: 'JAY@test.com', password: 'secret123' });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already registered/i);
  });

  it.each([
    [{ email: 'a@b.com', password: 'secret123' }, /name/i],
    [{ name: 'Jay', email: 'not-an-email', password: 'secret123' }, /email/i],
    [{ name: 'Jay', email: 'a@b.com', password: '123' }, /password/i],
  ])('rejects invalid input %p with 400', async (body, message) => {
    const { app } = buildTestApp();
    const res = await request(app).post('/api/auth/register').send(body);
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(message);
  });
});
