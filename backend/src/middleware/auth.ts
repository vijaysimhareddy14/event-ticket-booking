import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { ForbiddenError, UnauthorizedError } from '../errors/AppError';
import type { Role } from '../types/user';

export interface AuthContext {
  userId: number;
  role: Role;
}

/** Verifies the `Authorization: Bearer <token>` header and stores the caller in res.locals. */
export function authenticate(jwtSecret: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const [scheme, token] = (req.headers.authorization ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedError();
    }
    try {
      const payload = jwt.verify(token, jwtSecret) as jwt.JwtPayload;
      res.locals.auth = { userId: Number(payload.sub), role: payload.role } satisfies AuthContext;
    } catch {
      throw new UnauthorizedError('Invalid or expired token');
    }
    next();
  };
}

/** Must run after `authenticate`. Lets only admins through. */
export function requireAdmin(_req: Request, res: Response, next: NextFunction) {
  if (currentUser(res).role !== 'admin') {
    throw new ForbiddenError('Only admins can do this');
  }
  next();
}

export function currentUser(res: Response): AuthContext {
  return res.locals.auth as AuthContext;
}
