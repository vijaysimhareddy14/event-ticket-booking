import { Router } from 'express';
import { currentUser } from '../middleware/auth';
import type { BookingService } from '../services/bookingService';
import { idParamSchema } from '../validation/eventSchemas';
import { validate } from '../validation/validate';

export function bookingRoutes(bookings: BookingService) {
  const router = Router();

  router.get('/me', (_req, res) => {
    res.json({ bookings: bookings.listForUser(currentUser(res).userId) });
  });

  router.post('/:id/cancel', (req, res) => {
    const { id } = validate(idParamSchema, req.params);
    res.json({ booking: bookings.cancel(currentUser(res).userId, id) });
  });

  return router;
}
