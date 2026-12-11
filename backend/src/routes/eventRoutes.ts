import { Router } from 'express';
import { currentUser, requireAdmin } from '../middleware/auth';
import type { BookingService } from '../services/bookingService';
import { bookTicketsSchema } from '../validation/bookingSchemas';
import type { EventService } from '../services/eventService';
import {
  addSeatsSchema,
  eventSchema,
  eventSearchSchema,
  eventUpdateSchema,
  idParamSchema,
} from '../validation/eventSchemas';
import { validate } from '../validation/validate';

export function eventRoutes(events: EventService, bookings: BookingService) {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json({ events: events.listUpcoming() });
  });

  // Declared before any '/:id' route so "search" is never mistaken for an id.
  router.get('/search', (req, res) => {
    res.json({ events: events.search(validate(eventSearchSchema, req.query)) });
  });

  router.post('/', requireAdmin, (req, res) => {
    const event = events.create(validate(eventSchema, req.body));
    res.status(201).json({ event });
  });

  router.put('/:id', requireAdmin, (req, res) => {
    const { id } = validate(idParamSchema, req.params);
    const event = events.update(id, validate(eventUpdateSchema, req.body));
    res.json({ event });
  });

  router.delete('/:id', requireAdmin, (req, res) => {
    const { id } = validate(idParamSchema, req.params);
    events.delete(id);
    res.status(204).end();
  });

  router.post('/:id/book', (req, res) => {
    const { id } = validate(idParamSchema, req.params);
    const { tickets } = validate(bookTicketsSchema, req.body);
    const booking = bookings.book(currentUser(res).userId, id, tickets);
    res.status(201).json({ booking });
  });

  router.post('/:id/add-seats', requireAdmin, (req, res) => {
    const { id } = validate(idParamSchema, req.params);
    const { seats } = validate(addSeatsSchema, req.body);
    res.json({ event: events.addSeats(id, seats) });
  });

  return router;
}
