import request from 'supertest';
import { buildTestApp } from './helpers';

describe('app', () => {
  it('responds with JSON 404 for unknown routes', async () => {
    const { app } = buildTestApp();
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
  });
});
