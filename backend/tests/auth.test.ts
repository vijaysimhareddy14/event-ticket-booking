import request from 'supertest';
import jwt from 'jsonwebtoken';
import { buildTestApp, TEST_JWT_SECRET } from './helpers';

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

describe('POST /api/auth/login', () => {
  const credentials = { email: 'jay@test.com', password: 'secret123' };

  async function registeredApp() {
    const { app } = buildTestApp();
    await request(app).post('/api/auth/register').send({ name: 'Jay', ...credentials });
    return app;
  }

  it('returns a JWT and the user for valid credentials', async () => {
    const app = await registeredApp();

    const res = await request(app).post('/api/auth/login').send(credentials);

    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe('string');
    const payload = jwt.verify(res.body.token, TEST_JWT_SECRET) as jwt.JwtPayload;
    expect(payload.role).toBe('user');
    expect(res.body.user.email).toBe('jay@test.com');
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it('rejects a wrong password with 401', async () => {
    const app = await registeredApp();
    const res = await request(app).post('/api/auth/login').send({ ...credentials, password: 'wrong-pass' });
    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/invalid email or password/i);
  });

  it('rejects an unknown email with the same 401 message', async () => {
    const app = await registeredApp();
    const res = await request(app).post('/api/auth/login').send({ ...credentials, email: 'nobody@test.com' });
    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/invalid email or password/i);
  });
});
