import { Router } from 'express';
import { currentUser } from '../middleware/auth';
import type { BookingService } from '../services/bookingService';

export function bookingRoutes(bookings: BookingService) {
  const router = Router();

  router.get('/me', (_req, res) => {
    res.json({ bookings: bookings.listForUser(currentUser(res).userId) });
  });

  return router;
}
