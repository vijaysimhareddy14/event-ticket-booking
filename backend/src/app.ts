import express from 'express';
import cors from 'cors';
import type { DB } from './db/database';
import { UserRepository } from './repositories/userRepository';
import { AuthService } from './services/authService';
import { EventRepository } from './repositories/eventRepository';
import { EventService } from './services/eventService';
import { authRoutes } from './routes/authRoutes';
import { eventRoutes } from './routes/eventRoutes';
import { authenticate } from './middleware/auth';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

export interface AppDependencies {
  db: DB;
  jwtSecret: string;
  /** Injectable clock so time-based rules can be tested deterministically. */
  now?: () => Date;
}

/**
 * Builds the Express application with all its dependencies wired together.
 * Kept separate from server.ts so tests can exercise the app without opening a port.
 */
export function createApp({ db, jwtSecret, now = () => new Date() }: AppDependencies) {
  const users = new UserRepository(db);
  const authService = new AuthService(users, jwtSecret);
  const eventService = new EventService(new EventRepository(db), now);

  const app = express();
  app.use(cors());
  app.use(express.json());

  app.use('/api/auth', authRoutes(authService));

  // Event and booking routes are only available to logged-in users.
  const requireAuth = authenticate(jwtSecret);
  app.use('/api/events', requireAuth, eventRoutes(eventService));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
