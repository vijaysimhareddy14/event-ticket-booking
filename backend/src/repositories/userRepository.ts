import type { DB } from '../db/database';
import type { Role, User } from '../types/user';

interface UserRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: Role;
  created_at: string;
}

const toUser = (row: UserRow): User => ({
  id: row.id,
  name: row.name,
  email: row.email,
  passwordHash: row.password_hash,
  role: row.role,
  createdAt: row.created_at,
});

export class UserRepository {
  constructor(private readonly db: DB) {}

  create(data: { name: string; email: string; passwordHash: string; role?: Role }): User {
    const result = this.db
      .prepare(
        `INSERT INTO users (name, email, password_hash, role, created_at)
         VALUES (@name, @email, @passwordHash, @role, @createdAt)`,
      )
      .run({ ...data, role: data.role ?? 'user', createdAt: new Date().toISOString() });
    return this.findById(Number(result.lastInsertRowid))!;
  }

  findById(id: number): User | undefined {
    const row = this.db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined;
    return row && toUser(row);
  }

  findByEmail(email: string): User | undefined {
    const row = this.db.prepare('SELECT * FROM users WHERE email = ?').get(email) as UserRow | undefined;
    return row && toUser(row);
  }
}
