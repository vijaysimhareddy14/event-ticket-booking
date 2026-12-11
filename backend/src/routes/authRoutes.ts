import { Router } from 'express';
import type { AuthService } from '../services/authService';
import { validate } from '../validation/validate';
import { registerSchema } from '../validation/authSchemas';

export function authRoutes(auth: AuthService) {
  const router = Router();

  router.post('/register', async (req, res) => {
    const input = validate(registerSchema, req.body);
    const user = await auth.register(input);
    res.status(201).json({ user });
  });

  return router;
}
