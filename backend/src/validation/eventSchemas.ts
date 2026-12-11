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

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/** Query-string number, e.g. "?minPrice=500". */
const queryNumber = (label: string) =>
  z
    .string()
    .refine((value) => value.trim() !== '' && !Number.isNaN(Number(value)), `${label} must be a number`)
    .transform(Number);

/** Query-string date. A bare date like "2027-02-01" means the start of that day, or its end when `endOfDay` is set. */
const queryDate = (endOfDay: boolean) =>
  z
    .string()
    .refine((value) => !Number.isNaN(Date.parse(value)), 'must be a valid date')
    .transform((value) =>
      DATE_ONLY.test(value) && endOfDay
        ? new Date(`${value}T23:59:59.999Z`).toISOString()
        : new Date(value).toISOString(),
    );

export const eventSearchSchema = z
  .object({
    name: z.string().trim().min(1).optional(),
    venue: z.string().trim().min(1).optional(),
    category: z.enum(EVENT_CATEGORIES, { message: `Category must be one of: ${EVENT_CATEGORIES.join(', ')}` }).optional(),
    from: queryDate(false).optional(),
    to: queryDate(true).optional(),
    minPrice: queryNumber('minPrice').optional(),
    maxPrice: queryNumber('maxPrice').optional(),
  })
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
    message: 'minPrice cannot be greater than maxPrice',
  })
  .refine((q) => q.from === undefined || q.to === undefined || q.from <= q.to, {
    message: '"from" date cannot be after "to" date',
  });

export type EventSearchInput = z.infer<typeof eventSearchSchema>;

/** For updates: any subset of event fields, but at least one. */
export const eventUpdateSchema = eventSchema
  .partial()
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: 'Provide at least one field to update',
  });

export type EventUpdateInput = z.infer<typeof eventUpdateSchema>;

/** Route parameter ids such as /api/events/:id. */
export const idParamSchema = z.object({
  id: z.coerce.number({ message: 'id must be a number' }).int('id must be a whole number').positive('id must be positive'),
});

export const addSeatsSchema = z.object({
  seats: z
    .number({ message: 'seats must be a number' })
    .int('seats must be a whole number')
    .min(1, 'seats must be at least 1'),
});
