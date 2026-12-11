import type { Booking, EventItem } from '../api/types'

export type Availability = { canBook: true } | { canBook: false; reason: 'Sold out' | 'Event started' }

/** Mirrors the backend rules so the UI can disable the Book button up front. */
export function bookingAvailability(event: EventItem, now: Date = new Date()): Availability {
  if (new Date(event.dateTime) <= now) return { canBook: false, reason: 'Event started' }
  if (event.seatsAvailable <= 0) return { canBook: false, reason: 'Sold out' }
  return { canBook: true }
}

/** A booking can be cancelled once, and only before its event starts. */
export function canCancel(booking: Booking, now: Date = new Date()): boolean {
  return booking.status === 'confirmed' && new Date(booking.event.dateTime) > now
}
