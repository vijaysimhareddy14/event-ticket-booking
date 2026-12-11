import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EventCard } from './EventCard'
import type { EventItem } from '../api/types'

const now = new Date('2027-01-01T10:00:00Z')

const event = (overrides: Partial<EventItem> = {}): EventItem => ({
  id: 7,
  code: 'COLDPLAY-HYD',
  name: 'Coldplay Live',
  venue: 'Gachibowli Stadium',
  category: 'concert',
  dateTime: '2027-02-14T14:00:00Z',
  price: 2500,
  seatsAvailable: 4,
  ...overrides,
})

function renderCard(overrides: Partial<EventItem> = {}, props: Partial<Parameters<typeof EventCard>[0]> = {}) {
  const onBook = vi.fn().mockResolvedValue(undefined)
  render(<EventCard event={event(overrides)} now={now} onBook={onBook} {...props} />)
  return { onBook, user: userEvent.setup() }
}

describe('EventCard', () => {
  it('shows the key event details', () => {
    renderCard()
    expect(screen.getByRole('heading', { name: 'Coldplay Live' })).toBeInTheDocument()
    expect(screen.getByText('Gachibowli Stadium')).toBeInTheDocument()
    expect(screen.getByText('₹2,500')).toBeInTheDocument()
    expect(screen.getByText(/4 seats left/i)).toBeInTheDocument()
  })

  it('lets the user choose a number of tickets and book them', async () => {
    const { onBook, user } = renderCard()

    await user.click(screen.getByRole('button', { name: /more tickets/i }))
    await user.click(screen.getByRole('button', { name: /more tickets/i }))
    await user.click(screen.getByRole('button', { name: /^book/i }))

    expect(onBook).toHaveBeenCalledWith(7, 3)
  })

  it('does not let the ticket count go above the seats available', async () => {
    const { user } = renderCard({ seatsAvailable: 2 })
    const more = screen.getByRole('button', { name: /more tickets/i })

    await user.click(more)

    expect(screen.getByLabelText(/tickets/i)).toHaveTextContent('2')
    expect(more).toBeDisabled()
  })

  it('disables booking when the event is sold out', () => {
    renderCard({ seatsAvailable: 0 })
    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled()
  })

  it('disables booking when the event has already started', () => {
    renderCard({ dateTime: '2026-12-31T10:00:00Z' })
    expect(screen.getByRole('button', { name: /event started/i })).toBeDisabled()
  })

  it('shows admin actions only to admins', () => {
    const { unmount } = render(<EventCard event={event()} now={now} onBook={vi.fn()} />)
    expect(screen.queryByRole('button', { name: /edit/i })).not.toBeInTheDocument()
    unmount()

    render(<EventCard event={event()} now={now} onBook={vi.fn()} adminActions={{ onEdit: vi.fn(), onDelete: vi.fn(), onAddSeats: vi.fn() }} />)
    expect(screen.getByRole('button', { name: /edit/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /delete/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /add seats/i })).toBeInTheDocument()
  })
})
