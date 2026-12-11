import { z } from 'zod';
import { EVENT_CATEGORIES } from '../types/event';

/** Accepts any string the Date parser understands and normalises it to UTC ISO format. */
const isoDateTime = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), 'must be a valid date and time')
  .transform((value) => new Date(value).toISOString());

export const eventSchema = z.object({
  code: z.string().trim().min(1, 'Event code is required').max(50),
  name: z.string().trim().min(1, 'Name is required').max(200),
  venue: z.string().trim().min(1, 'Venue is required').max(200),
  category: z.enum(EVENT_CATEGORIES, {
    message: `Category must be one of: ${EVENT_CATEGORIES.join(', ')}`,
  }),
  dateTime: isoDateTime,
  price: z.number({ message: 'Price must be a number' }).min(0, 'Price cannot be negative'),
  seatsAvailable: z
    .number({ message: 'Seats available must be a number' })
    .int('Seats available must be a whole number')
    .min(0, 'Seats available cannot be negative'),
});

export type EventInput = z.infer<typeof eventSchema>;
