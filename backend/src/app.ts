import express from 'express';
import cors from 'cors';
import { transactionFor, type DB } from './db/database';
import { UserRepository } from './repositories/userRepository';
import { AuthService } from './services/authService';
import { EventRepository } from './repositories/eventRepository';
import { EventService } from './services/eventService';
import { authRoutes } from './routes/authRoutes';
import { eventRoutes } from './routes/eventRoutes';
import { bookingRoutes } from './routes/bookingRoutes';
import { BookingRepository } from './repositories/bookingRepository';
import { BookingService } from './services/bookingService';
import { authenticate } from './middleware/auth';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

export interface AppDependencies {
  db: DB;
  jwtSecret: string;
  jwtExpiresIn?: string;
  corsOrigin?: string;
  /** Injectable clock so time-based rules can be tested deterministically. */
  now?: () => Date;
}

/**
 * Builds the Express application with all its dependencies wired together.
 * Kept separate from server.ts so tests can exercise the app without opening a port.
 */
export function createApp({
  db,
  jwtSecret,
  jwtExpiresIn = '1d',
  corsOrigin = '*',
  now = () => new Date(),
}: AppDependencies) {
  const users = new UserRepository(db);
  const authService = new AuthService(users, jwtSecret, jwtExpiresIn);
  const transaction = transactionFor(db);
  const eventRepository = new EventRepository(db);
  const bookingRepository = new BookingRepository(db);
  const eventService = new EventService(eventRepository, bookingRepository, transaction, now);
  const bookingService = new BookingService(bookingRepository, eventRepository, eventService, transaction, now);

  const app = express();
  app.use(cors({ origin: corsOrigin }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', authRoutes(authService));

  // Event and booking routes are only available to logged-in users.
  const requireAuth = authenticate(jwtSecret);
  app.use('/api/events', requireAuth, eventRoutes(eventService, bookingService));
  app.use('/api/bookings', requireAuth, bookingRoutes(bookingService));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
