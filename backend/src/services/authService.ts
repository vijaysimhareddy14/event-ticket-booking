import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { UserRepository } from '../repositories/userRepository';
import { toPublicUser, type PublicUser, type Role } from '../types/user';
import type { LoginInput, RegisterInput } from '../validation/authSchemas';
import { ConflictError, UnauthorizedError } from '../errors/AppError';

const SALT_ROUNDS = 10;

/** Claims stored inside the JWT. */
export interface TokenPayload {
  sub: number;
  role: Role;
}

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly jwtSecret: string,
    private readonly tokenTtl: string = '1d',
  ) {}

  async register(input: RegisterInput): Promise<PublicUser> {
    if (this.users.findByEmail(input.email)) {
      throw new ConflictError('This email is already registered');
    }
    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    const user = this.users.create({ name: input.name, email: input.email, passwordHash });
    return toPublicUser(user);
  }

  async login(input: LoginInput): Promise<{ token: string; user: PublicUser }> {
    const user = this.users.findByEmail(input.email);
    // Same message for unknown email and wrong password, so we don't reveal which emails exist.
    const passwordMatches = user ? await bcrypt.compare(input.password, user.passwordHash) : false;
    if (!user || !passwordMatches) {
      throw new UnauthorizedError('Invalid email or password');
    }
    const token = jwt.sign({ role: user.role }, this.jwtSecret, {
      subject: String(user.id),
      expiresIn: this.tokenTtl as jwt.SignOptions['expiresIn'],
    });
    return { token, user: toPublicUser(user) };
  }
}
