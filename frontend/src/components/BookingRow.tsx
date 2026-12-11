import type { Booking } from '../api/types'
import { categoryStyle } from '../lib/categories'
import { canCancel } from '../lib/eventRules'
import { formatDateTime, formatPrice } from '../lib/format'

interface Props {
  booking: Booking
  onCancel: (bookingId: number) => void
  cancelling?: boolean
  now?: Date
}

export function BookingRow({ booking, onCancel, cancelling = false, now = new Date() }: Props) {
  const { event } = booking
  const cancelled = booking.status === 'cancelled'
  const eventOver = new Date(event.dateTime) <= now

  return (
    <li className={`flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-900/5 sm:flex-row sm:items-center ${cancelled ? 'opacity-60' : ''}`}>
      <div className={`hidden h-14 w-1.5 shrink-0 rounded-full sm:block ${categoryStyle[event.category].stub}`} />
      <div className="min-w-0 flex-1">
        <p className={`font-display text-lg font-bold text-stone-900 ${cancelled ? 'line-through decoration-2' : ''}`}>{event.name}</p>
        <p className="text-sm text-stone-500">
          {event.venue} · {formatDateTime(event.dateTime)}
        </p>
        <p className="mt-1 text-xs text-stone-400">
          Booked {formatDateTime(booking.bookedAt)} · #{booking.id}
        </p>
      </div>

      <div className="flex items-center gap-4 sm:text-right">
        <div>
          <p className="font-semibold text-stone-900">{formatPrice(booking.totalPrice)}</p>
          <p className="text-sm text-stone-500">
            {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
          </p>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
            cancelled ? 'bg-stone-100 text-stone-500' : eventOver ? 'bg-stone-100 text-stone-600' : 'bg-emerald-100 text-emerald-800'
          }`}
        >
          {cancelled ? 'Cancelled' : eventOver ? 'Attended' : 'Confirmed'}
        </span>
        {canCancel(booking, now) && (
          <button
            type="button"
            disabled={cancelling}
            onClick={() => onCancel(booking.id)}
            className="rounded-xl border border-stone-300 px-3 py-1.5 text-sm font-semibold text-stone-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
          >
            {cancelling ? 'Cancelling…' : 'Cancel'}
          </button>
        )}
      </div>
    </li>
  )
}
