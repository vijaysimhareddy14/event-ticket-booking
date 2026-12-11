import bcrypt from 'bcryptjs';
import type { UserRepository } from '../repositories/userRepository';
import { toPublicUser, type PublicUser } from '../types/user';
import type { RegisterInput } from '../validation/authSchemas';

const SALT_ROUNDS = 10;

export class AuthService {
  constructor(private readonly users: UserRepository) {}

  async register(input: RegisterInput): Promise<PublicUser> {
    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    const user = this.users.create({ name: input.name, email: input.email, passwordHash });
    return toPublicUser(user);
  }
}
