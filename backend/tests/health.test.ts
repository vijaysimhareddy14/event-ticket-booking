import request from 'supertest';
import { createApp } from '../src/app';

describe('app', () => {
  it('responds with JSON 404 for unknown routes', async () => {
    const res = await request(createApp()).get('/api/does-not-exist');
    expect(res.status).toBe(404);
  });
});
