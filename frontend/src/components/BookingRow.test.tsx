import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BookingRow } from './BookingRow'
import type { Booking } from '../api/types'

const now = new Date('2027-01-01T10:00:00Z')

const booking = (overrides: Partial<Booking> = {}): Booking => ({
  id: 3,
  userId: 1,
  eventId: 7,
  tickets: 2,
  totalPrice: 5000,
  status: 'confirmed',
  bookedAt: '2026-12-20T10:00:00Z',
  cancelledAt: null,
  event: { id: 7, code: 'COLDPLAY-HYD', name: 'Coldplay Live', venue: 'Gachibowli Stadium', category: 'concert', dateTime: '2027-02-14T14:00:00Z' },
  ...overrides,
})

describe('BookingRow', () => {
  it('shows the event, ticket count, total and status', () => {
    render(<BookingRow booking={booking()} now={now} onCancel={vi.fn()} />)
    expect(screen.getByText('Coldplay Live')).toBeInTheDocument()
    expect(screen.getByText(/2 tickets/i)).toBeInTheDocument()
    expect(screen.getByText('₹5,000')).toBeInTheDocument()
    expect(screen.getByText(/confirmed/i)).toBeInTheDocument()
  })

  it('lets the user cancel a confirmed booking for an upcoming event', async () => {
    const onCancel = vi.fn()
    render(<BookingRow booking={booking()} now={now} onCancel={onCancel} />)

    await userEvent.click(screen.getByRole('button', { name: /cancel/i }))

    expect(onCancel).toHaveBeenCalledWith(3)
  })

  it('has no Cancel button for a cancelled booking', () => {
    render(<BookingRow booking={booking({ status: 'cancelled' })} now={now} onCancel={vi.fn()} />)
    expect(screen.queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument()
    expect(screen.getByText(/cancelled/i)).toBeInTheDocument()
  })

  it('has no Cancel button once the event has started', () => {
    const started = booking({ event: { ...booking().event, dateTime: '2026-12-31T10:00:00Z' } })
    render(<BookingRow booking={started} now={now} onCancel={vi.fn()} />)
    expect(screen.queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument()
  })
})
