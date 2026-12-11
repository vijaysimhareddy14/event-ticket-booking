export type Role = 'user' | 'admin'

export interface User {
  id: number
  name: string
  email: string
  role: Role
}

export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const
export type Category = (typeof CATEGORIES)[number]

export interface EventItem {
  id: number
  code: string
  name: string
  venue: string
  category: Category
  dateTime: string
  price: number
  seatsAvailable: number
}

export type BookingStatus = 'confirmed' | 'cancelled'

export interface Booking {
  id: number
  userId: number
  eventId: number
  tickets: number
  totalPrice: number
  status: BookingStatus
  bookedAt: string
  cancelledAt: string | null
  event: Pick<EventItem, 'id' | 'code' | 'name' | 'venue' | 'category' | 'dateTime'>
}
