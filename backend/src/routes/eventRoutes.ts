import { Router } from 'express';
import { requireAdmin } from '../middleware/auth';
import type { EventService } from '../services/eventService';
import { eventSchema, eventSearchSchema } from '../validation/eventSchemas';
import { validate } from '../validation/validate';

export function eventRoutes(events: EventService) {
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

  return router;
}
