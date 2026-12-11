import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, type EventFilters } from '../api/endpoints'
import { ApiError } from '../api/client'
import type { EventItem } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { EventCard } from '../components/EventCard'
import { SearchFilters } from '../components/SearchFilters'
import { useToast } from '../components/Toast'
import { AddSeatsDialog, DeleteEventDialog, EventFormDialog } from '../components/AdminDialogs'

type AdminDialog =
  | { kind: 'create' }
  | { kind: 'edit'; event: EventItem }
  | { kind: 'delete'; event: EventItem }
  | { kind: 'seats'; event: EventItem }
  | null

export function EventsPage() {
  const { token, isAdmin, logout } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [events, setEvents] = useState<EventItem[]>([])
  const [filters, setFilters] = useState<EventFilters | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [dialog, setDialog] = useState<AdminDialog>(null)

  const handleError = useCallback(
    (err: unknown) => {
      if (err instanceof ApiError && err.status === 401) {
        logout()
        return
      }
      toast(err instanceof Error ? err.message : 'Something went wrong', 'error')
    },
    [logout, toast],
  )

  const load = useCallback(
    async (activeFilters: EventFilters | null) => {
      if (!token) return
      setLoading(true)
      setError(null)
      try {
        const hasFilters = activeFilters && Object.values(activeFilters).some(Boolean)
        const result = hasFilters ? await api.searchEvents(token, activeFilters) : await api.listEvents(token)
        setEvents(result.events)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not load events')
        if (err instanceof ApiError && err.status === 401) logout()
      } finally {
        setLoading(false)
      }
    },
    [token, logout],
  )

  useEffect(() => {
    load(filters)
  }, [load, filters])

  async function book(eventId: number, tickets: number) {
    try {
      const { booking } = await api.bookTickets(token!, eventId, tickets)
      toast(`Booked ${booking.tickets} ${booking.tickets === 1 ? 'ticket' : 'tickets'}! See them in My Bookings.`)
      await load(filters)
    } catch (err) {
      handleError(err)
      await load(filters)
    }
  }

  const reload = () => load(filters)

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold tracking-wider text-[#ff5a36] uppercase">Upcoming</p>
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">What's on</h1>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => navigate('/bookings')} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-stone-700 ring-1 ring-stone-900/10 hover:bg-white sm:hidden">
            My Bookings
          </button>
          {isAdmin && (
            <button type="button" onClick={() => setDialog({ kind: 'create' })} className="rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#ff5a36]">
              + New event
            </button>
          )}
        </div>
      </section>

      <SearchFilters onSearch={setFilters} />

      {error && <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-white/70" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-stone-300 p-12 text-center">
          <p className="font-display text-xl font-bold">No events found</p>
          <p className="mt-1 text-sm text-stone-500">Try a different search, or clear the filters.</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onBook={book}
              adminActions={
                isAdmin
                  ? {
                      onEdit: (e) => setDialog({ kind: 'edit', event: e }),
                      onDelete: (e) => setDialog({ kind: 'delete', event: e }),
                      onAddSeats: (e) => setDialog({ kind: 'seats', event: e }),
                    }
                  : undefined
              }
            />
          ))}
        </div>
      )}

      {dialog?.kind === 'create' && <EventFormDialog onClose={() => setDialog(null)} onSaved={reload} />}
      {dialog?.kind === 'edit' && <EventFormDialog event={dialog.event} onClose={() => setDialog(null)} onSaved={reload} />}
      {dialog?.kind === 'delete' && <DeleteEventDialog event={dialog.event} onClose={() => setDialog(null)} onDeleted={reload} />}
      {dialog?.kind === 'seats' && <AddSeatsDialog event={dialog.event} onClose={() => setDialog(null)} onSaved={reload} />}
    </div>
  )
}
