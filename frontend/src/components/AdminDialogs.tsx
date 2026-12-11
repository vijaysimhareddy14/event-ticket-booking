import { useState, type FormEvent } from 'react'
import { api, type EventInput } from '../api/endpoints'
import { CATEGORIES, type Category, type EventItem } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { categoryStyle } from '../lib/categories'
import { toDateTimeLocal } from '../lib/format'
import { Modal } from './Modal'
import { useToast } from './Toast'
import { ErrorMessage, Field, Input, PrimaryButton, Select } from './ui'

const errorText = (err: unknown) => (err instanceof Error ? err.message : 'Something went wrong')

/** Create a new event, or edit an existing one when `event` is given. */
export function EventFormDialog({ event, onClose, onSaved }: { event?: EventItem; onClose: () => void; onSaved: () => void }) {
  const { token } = useAuth()
  const toast = useToast()
  const [form, setForm] = useState({
    code: event?.code ?? '',
    name: event?.name ?? '',
    venue: event?.venue ?? '',
    category: (event?.category ?? 'concert') as Category,
    dateTime: event ? toDateTimeLocal(event.dateTime) : '',
    price: event ? String(event.price) : '',
    seatsAvailable: event ? String(event.seatsAvailable) : '',
  })
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSaving(true)
    const payload: EventInput = {
      code: form.code.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category,
      dateTime: new Date(form.dateTime).toISOString(),
      price: Number(form.price),
      seatsAvailable: Number(form.seatsAvailable),
    }
    try {
      if (event) await api.updateEvent(token!, event.id, payload)
      else await api.createEvent(token!, payload)
      toast(event ? 'Event updated' : 'Event created')
      onSaved()
      onClose()
    } catch (err) {
      setError(errorText(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title={event ? 'Edit event' : 'New event'} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field label="Name">
            <Input required value={form.name} onChange={set('name')} placeholder="Coldplay Live" />
          </Field>
        </div>
        <Field label="Event code">
          <Input required value={form.code} onChange={set('code')} placeholder="COLDPLAY-HYD-27" className="font-mono uppercase" />
        </Field>
        <Field label="Category">
          <Select value={form.category} onChange={set('category')}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {categoryStyle[c].label}
              </option>
            ))}
          </Select>
        </Field>
        <div className="sm:col-span-2">
          <Field label="Venue">
            <Input required value={form.venue} onChange={set('venue')} placeholder="Gachibowli Stadium, Hyderabad" />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Date and time">
            <Input type="datetime-local" required value={form.dateTime} onChange={set('dateTime')} />
          </Field>
        </div>
        <Field label="Ticket price (₹)">
          <Input type="number" required min={0} step="0.01" value={form.price} onChange={set('price')} />
        </Field>
        <Field label="Seats available">
          <Input type="number" required min={0} step={1} value={form.seatsAvailable} onChange={set('seatsAvailable')} />
        </Field>
        <div className="sm:col-span-2">
          <ErrorMessage message={error} />
        </div>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-100">
            Cancel
          </button>
          <PrimaryButton type="submit" disabled={saving}>
            {saving ? 'Saving…' : event ? 'Save changes' : 'Create event'}
          </PrimaryButton>
        </div>
      </form>
    </Modal>
  )
}

export function AddSeatsDialog({ event, onClose, onSaved }: { event: EventItem; onClose: () => void; onSaved: () => void }) {
  const { token } = useAuth()
  const toast = useToast()
  const [seats, setSeats] = useState('50')
  const [error, setError] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    try {
      const result = await api.addSeats(token!, event.id, Number(seats))
      toast(`${event.name} now has ${result.event.seatsAvailable} seats`)
      onSaved()
      onClose()
    } catch (err) {
      setError(errorText(err))
    }
  }

  return (
    <Modal title="Add seats" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-stone-500">
          <span className="font-semibold text-stone-900">{event.name}</span> has {event.seatsAvailable} seats left.
        </p>
        <Field label="Seats to add">
          <Input type="number" min={1} step={1} required value={seats} onChange={(e) => setSeats(e.target.value)} />
        </Field>
        <ErrorMessage message={error} />
        <div className="flex justify-end">
          <PrimaryButton type="submit">Add seats</PrimaryButton>
        </div>
      </form>
    </Modal>
  )
}

export function DeleteEventDialog({ event, onClose, onDeleted }: { event: EventItem; onClose: () => void; onDeleted: () => void }) {
  const { token } = useAuth()
  const toast = useToast()
  const [error, setError] = useState<string | null>(null)

  async function confirm() {
    try {
      await api.deleteEvent(token!, event.id)
      toast('Event deleted')
      onDeleted()
      onClose()
    } catch (err) {
      setError(errorText(err))
    }
  }

  return (
    <Modal title="Delete event?" onClose={onClose}>
      <p className="text-sm text-stone-600">
        <span className="font-semibold text-stone-900">{event.name}</span> ({event.code}) will be removed permanently. Events with confirmed bookings can't be deleted.
      </p>
      <div className="mt-4">
        <ErrorMessage message={error} />
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-100">
          Keep it
        </button>
        <button type="button" onClick={confirm} className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
          Delete event
        </button>
      </div>
    </Modal>
  )
}
