import { useState } from 'react'
import type { EventItem } from '../api/types'
import { categoryStyle } from '../lib/categories'
import { bookingAvailability } from '../lib/eventRules'
import { dayOfMonth, formatPrice, monthShort, timeOfDay } from '../lib/format'

interface AdminActions {
  onEdit: (event: EventItem) => void
  onDelete: (event: EventItem) => void
  onAddSeats: (event: EventItem) => void
}

interface Props {
  event: EventItem
  onBook: (eventId: number, tickets: number) => Promise<void> | void
  /** Only passed for admins. */
  adminActions?: AdminActions
  now?: Date
}

/** An event shown as a ticket: details on the left, a coloured date stub on the right. */
export function EventCard({ event, onBook, adminActions, now = new Date() }: Props) {
  const [tickets, setTickets] = useState(1)
  const [booking, setBooking] = useState(false)
  const availability = bookingAvailability(event, now)
  const style = categoryStyle[event.category]
  const fewLeft = event.seatsAvailable > 0 && event.seatsAvailable <= 10

  async function handleBook() {
    setBooking(true)
    try {
      await onBook(event.id, tickets)
      setTickets(1)
    } finally {
      setBooking(false)
    }
  }

  return (
    <article className="group flex overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-900/5 transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex min-w-0 flex-1 flex-col gap-4 p-5">
        <div className="flex items-center justify-between gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${style.chip}`}>{style.label}</span>
          <span className="font-mono text-[11px] tracking-wider text-stone-400">{event.code}</span>
        </div>

        <div>
          <h3 className="font-display text-xl leading-tight font-bold text-stone-900">{event.name}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-stone-500">
            <svg aria-hidden className="size-4 shrink-0" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18s6-5.2 6-10A6 6 0 1 0 4 8c0 4.8 6 10 6 10Zm0-7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" clipRule="evenodd" />
            </svg>
            <span className="truncate">{event.venue}</span>
          </p>
        </div>

        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="text-2xl font-bold text-stone-900">{formatPrice(event.price)}</p>
            <p className={`text-xs font-medium ${event.seatsAvailable === 0 ? 'text-stone-400' : fewLeft ? 'text-orange-600' : 'text-stone-500'}`}>
              {event.seatsAvailable === 0 ? 'No seats left' : `${event.seatsAvailable} seats left`}
            </p>
          </div>

          {availability.canBook && (
            <div className="flex items-center rounded-full bg-stone-100 p-1" >
              <button
                type="button"
                aria-label="Fewer tickets"
                className="grid size-7 place-items-center rounded-full text-stone-700 hover:bg-white disabled:opacity-30"
                disabled={tickets <= 1}
                onClick={() => setTickets((t) => t - 1)}
              >
                −
              </button>
              <span aria-label="Tickets" className="w-7 text-center text-sm font-semibold tabular-nums">
                {tickets}
              </span>
              <button
                type="button"
                aria-label="More tickets"
                className="grid size-7 place-items-center rounded-full text-stone-700 hover:bg-white disabled:opacity-30"
                disabled={tickets >= event.seatsAvailable}
                onClick={() => setTickets((t) => t + 1)}
              >
                +
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          disabled={!availability.canBook || booking}
          onClick={handleBook}
          className="w-full rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#ff5a36] disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-500"
        >
          {!availability.canBook
            ? availability.reason
            : booking
              ? 'Booking…'
              : `Book ${tickets} ${tickets === 1 ? 'ticket' : 'tickets'} · ${formatPrice(event.price * tickets)}`}
        </button>

        {adminActions && (
          <div className="flex gap-2 border-t border-dashed border-stone-200 pt-3 text-xs font-semibold">
            <button type="button" className="rounded-lg px-2 py-1 text-stone-600 hover:bg-stone-100" onClick={() => adminActions.onEdit(event)}>
              Edit
            </button>
            <button type="button" className="rounded-lg px-2 py-1 text-stone-600 hover:bg-stone-100" onClick={() => adminActions.onAddSeats(event)}>
              Add seats
            </button>
            <button type="button" className="ml-auto rounded-lg px-2 py-1 text-red-600 hover:bg-red-50" onClick={() => adminActions.onDelete(event)}>
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Ticket stub with perforated edge */}
      <div className={`relative flex w-20 shrink-0 flex-col items-center justify-center text-white ${style.stub}`}>
        <span aria-hidden className="absolute -top-3 -left-3 size-6 rounded-full bg-[#f6f1e7]" />
        <span aria-hidden className="absolute -bottom-3 -left-3 size-6 rounded-full bg-[#f6f1e7]" />
        <span aria-hidden className="absolute inset-y-4 left-0 border-l-2 border-dashed border-white/50" />
        <span className="text-xs font-semibold tracking-widest opacity-80">{monthShort(event.dateTime)}</span>
        <span className="font-display text-3xl leading-none font-bold">{dayOfMonth(event.dateTime)}</span>
        <span className="mt-1 text-[11px] font-medium opacity-90">{timeOfDay(event.dateTime)}</span>
      </div>
    </article>
  )
}
