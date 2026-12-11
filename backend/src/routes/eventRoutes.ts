import { Router } from 'express';

export function eventRoutes() {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json({ events: [] });
  });

  return router;
}
