import bcrypt from 'bcryptjs';
import type { UserRepository } from '../repositories/userRepository';
import { toPublicUser, type PublicUser } from '../types/user';
import type { RegisterInput } from '../validation/authSchemas';
import { ConflictError } from '../errors/AppError';

const SALT_ROUNDS = 10;

export class AuthService {
  constructor(private readonly users: UserRepository) {}

  async register(input: RegisterInput): Promise<PublicUser> {
    if (this.users.findByEmail(input.email)) {
      throw new ConflictError('This email is already registered');
    }
    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    const user = this.users.create({ name: input.name, email: input.email, passwordHash });
    return toPublicUser(user);
  }
}
