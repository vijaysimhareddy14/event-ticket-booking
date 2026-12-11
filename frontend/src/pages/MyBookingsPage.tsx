import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/endpoints'
import type { Booking } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { BookingRow } from '../components/BookingRow'
import { useToast } from '../components/Toast'
import { formatPrice } from '../lib/format'

export function MyBookingsPage() {
  const { token } = useAuth()
  const toast = useToast()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [cancellingId, setCancellingId] = useState<number | null>(null)

  const load = useCallback(async () => {
    try {
      setBookings((await api.myBookings(token!)).bookings)
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not load bookings', 'error')
    } finally {
      setLoading(false)
    }
  }, [token, toast])

  useEffect(() => {
    load()
  }, [load])

  async function cancel(id: number) {
    setCancellingId(id)
    try {
      await api.cancelBooking(token!, id)
      toast('Booking cancelled, your seats have been released')
      await load()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not cancel', 'error')
    } finally {
      setCancellingId(null)
    }
  }

  const confirmed = bookings.filter((b) => b.status === 'confirmed')
  const ticketCount = confirmed.reduce((sum, b) => sum + b.tickets, 0)
  const spent = confirmed.reduce((sum, b) => sum + b.totalPrice, 0)

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold tracking-wider text-[#ff5a36] uppercase">Your tickets</p>
        <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">My Bookings</h1>
      </div>

      {!loading && bookings.length > 0 && (
        <dl className="grid grid-cols-3 gap-3">
          {[
            ['Active bookings', String(confirmed.length)],
            ['Tickets', String(ticketCount)],
            ['Total spent', formatPrice(spent)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-white p-4 ring-1 ring-stone-900/5">
              <dt className="text-xs font-semibold text-stone-500">{label}</dt>
              <dd className="font-display mt-1 text-2xl font-bold">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {loading ? (
        <div className="space-y-3">
          {[0, 1].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-white/70" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-stone-300 p-12 text-center">
          <p className="font-display text-xl font-bold">No bookings yet</p>
          <p className="mt-1 text-sm text-stone-500">When you book an event, your tickets will show up here.</p>
          <Link to="/" className="mt-4 inline-block rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#ff5a36]">
            Browse events
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {bookings.map((booking) => (
            <BookingRow key={booking.id} booking={booking} onCancel={cancel} cancelling={cancellingId === booking.id} />
          ))}
        </ul>
      )}
    </div>
  )
}
