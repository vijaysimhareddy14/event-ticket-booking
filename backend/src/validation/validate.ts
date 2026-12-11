import type { ZodType } from 'zod';
import { ValidationError } from '../errors/AppError';

/** Parses input with a zod schema and throws a readable ValidationError on failure. */
export function validate<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    const message = result.error.issues
      .map((issue) => (issue.path.length ? `${issue.path.join('.')}: ${issue.message}` : issue.message))
      .join('; ');
    throw new ValidationError(message);
  }
  return result.data;
}
