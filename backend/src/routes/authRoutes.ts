import { Router } from 'express';
import type { AuthService } from '../services/authService';
import { validate } from '../validation/validate';
import { loginSchema, registerSchema } from '../validation/authSchemas';

export function authRoutes(auth: AuthService) {
  const router = Router();

  router.post('/register', async (req, res) => {
    const user = await auth.register(validate(registerSchema, req.body));
    res.status(201).json({ user });
  });

  router.post('/login', async (req, res) => {
    const result = await auth.login(validate(loginSchema, req.body));
    res.json(result);
  });

  return router;
}
