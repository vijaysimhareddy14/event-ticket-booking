import { bookingAvailability, canCancel } from './eventRules'
import type { Booking, EventItem } from '../api/types'

const now = new Date('2027-01-01T10:00:00Z')

const event = (overrides: Partial<EventItem> = {}): EventItem => ({
  id: 1,
  code: 'E1',
  name: 'Show',
  venue: 'Hall',
  category: 'concert',
  dateTime: '2027-02-01T10:00:00Z',
  price: 100,
  seatsAvailable: 10,
  ...overrides,
})

describe('bookingAvailability', () => {
  it('is bookable when it is upcoming and has seats', () => {
    expect(bookingAvailability(event(), now)).toEqual({ canBook: true })
  })

  it('is not bookable when sold out', () => {
    expect(bookingAvailability(event({ seatsAvailable: 0 }), now)).toEqual({ canBook: false, reason: 'Sold out' })
  })

  it('is not bookable once the event has started', () => {
    expect(bookingAvailability(event({ dateTime: now.toISOString() }), now)).toEqual({
      canBook: false,
      reason: 'Event started',
    })
  })
})

describe('canCancel', () => {
  const booking = (overrides: Partial<Booking> = {}): Booking => ({
    id: 1,
    userId: 1,
    eventId: 1,
    tickets: 2,
    totalPrice: 200,
    status: 'confirmed',
    bookedAt: '2026-12-01T10:00:00Z',
    cancelledAt: null,
    event: { id: 1, code: 'E1', name: 'Show', venue: 'Hall', category: 'concert', dateTime: '2027-02-01T10:00:00Z' },
    ...overrides,
  })

  it('allows cancelling a confirmed booking for an upcoming event', () => {
    expect(canCancel(booking(), now)).toBe(true)
  })

  it('does not allow cancelling twice', () => {
    expect(canCancel(booking({ status: 'cancelled' }), now)).toBe(false)
  })

  it('does not allow cancelling after the event starts', () => {
    const started = booking({ event: { ...booking().event, dateTime: '2026-12-31T10:00:00Z' } })
    expect(canCancel(started, now)).toBe(false)
  })
})
