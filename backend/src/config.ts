export interface Config {
  port: number;
  databasePath: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  corsOrigin: string;
}

/** Reads configuration from environment variables. Fails fast if a required value is missing. */
export function loadConfig(env: Record<string, string | undefined> = process.env): Config {
  if (!env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not set. Copy backend/.env.example to backend/.env and fill it in.');
  }
  return {
    port: Number(env.PORT ?? 4000),
    databasePath: env.DATABASE_PATH ?? './data/events.db',
    jwtSecret: env.JWT_SECRET,
    jwtExpiresIn: env.JWT_EXPIRES_IN ?? '1d',
    corsOrigin: env.CORS_ORIGIN ?? '*',
  };
}
