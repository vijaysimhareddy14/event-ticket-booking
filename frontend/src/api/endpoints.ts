import { apiRequest } from './client'
import type { Booking, EventItem, User } from './types'

export type EventInput = Omit<EventItem, 'id'>

export interface EventFilters {
  name?: string
  venue?: string
  category?: string
  from?: string
  to?: string
  minPrice?: string
  maxPrice?: string
}

/** Every backend endpoint the app uses, in one place. */
export const api = {
  register: (data: { name: string; email: string; password: string }) =>
    apiRequest<{ user: User }>('/api/auth/register', { method: 'POST', body: data }),

  login: (data: { email: string; password: string }) =>
    apiRequest<{ token: string; user: User }>('/api/auth/login', { method: 'POST', body: data }),

  listEvents: (token: string) => apiRequest<{ events: EventItem[] }>('/api/events', { token }),

  searchEvents: (token: string, filters: EventFilters) => {
    const query = new URLSearchParams(
      Object.entries(filters).filter((entry): entry is [string, string] => Boolean(entry[1])),
    )
    return apiRequest<{ events: EventItem[] }>(`/api/events/search?${query}`, { token })
  },

  createEvent: (token: string, data: EventInput) =>
    apiRequest<{ event: EventItem }>('/api/events', { method: 'POST', body: data, token }),

  updateEvent: (token: string, id: number, data: Partial<EventInput>) =>
    apiRequest<{ event: EventItem }>(`/api/events/${id}`, { method: 'PUT', body: data, token }),

  deleteEvent: (token: string, id: number) => apiRequest<void>(`/api/events/${id}`, { method: 'DELETE', token }),

  addSeats: (token: string, id: number, seats: number) =>
    apiRequest<{ event: EventItem }>(`/api/events/${id}/add-seats`, { method: 'POST', body: { seats }, token }),

  bookTickets: (token: string, id: number, tickets: number) =>
    apiRequest<{ booking: Booking }>(`/api/events/${id}/book`, { method: 'POST', body: { tickets }, token }),

  myBookings: (token: string) => apiRequest<{ bookings: Booking[] }>('/api/bookings/me', { token }),

  cancelBooking: (token: string, id: number) =>
    apiRequest<{ booking: Booking }>(`/api/bookings/${id}/cancel`, { method: 'POST', token }),
}
