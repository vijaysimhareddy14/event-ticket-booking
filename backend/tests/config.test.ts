import { loadConfig } from '../src/config';

describe('loadConfig', () => {
  it('reads settings from the environment', () => {
    const config = loadConfig({ PORT: '5000', JWT_SECRET: 's3cret', DATABASE_PATH: './x.db' });
    expect(config).toMatchObject({ port: 5000, jwtSecret: 's3cret', databasePath: './x.db' });
  });

  it('falls back to sensible defaults', () => {
    const config = loadConfig({ JWT_SECRET: 's3cret' });
    expect(config).toMatchObject({ port: 4000, databasePath: './data/events.db', jwtExpiresIn: '1d' });
  });

  it('refuses to start without a JWT secret', () => {
    expect(() => loadConfig({})).toThrow(/JWT_SECRET/);
  });
});
