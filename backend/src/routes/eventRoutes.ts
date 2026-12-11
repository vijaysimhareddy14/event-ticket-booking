import { Router } from 'express';
import { requireAdmin } from '../middleware/auth';
import type { EventService } from '../services/eventService';
import { eventSchema, eventSearchSchema, eventUpdateSchema, idParamSchema } from '../validation/eventSchemas';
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

  return router;
}
