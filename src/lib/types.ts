export type Role = 'customer' | 'provider'

export type Category =
  | 'Electrician'
  | 'Plumber'
  | 'Cleaner'
  | 'Carpenter'
  | 'Painter'
  | 'AC Repair'

export const CATEGORIES: Category[] = [
  'Electrician',
  'Plumber',
  'Cleaner',
  'Carpenter',
  'Painter',
  'AC Repair',
]

export type BookingStatus =
  | 'Pending'
  | 'Accepted'
  | 'Rejected'
  | 'In Progress'
  | 'Completed'

export interface AppUser {
  uid: string
  name: string
  email: string
  role: Role
  /** Only for role === 'provider': the provider profile this user manages */
  providerId?: string
}

export interface Provider {
  id: string
  name: string
  category: Category
  location: string
  experienceYears: number
  pricePerHour: number
  rating: number // seed/base rating; live rating computed from reviews when present
  reviewCount: number
  bio: string
  photo: string
  available: boolean
}

export interface Booking {
  id: string // unique booking ID, e.g. BK-K3F9A2
  customerId: string
  customerName: string
  providerId: string
  providerName: string
  service: Category
  date: string // YYYY-MM-DD
  time: string // HH:MM
  location: string
  description: string
  status: BookingStatus
  createdAt: number
  updatedAt: number
  reviewed: boolean
}

export interface Review {
  id: string
  bookingId: string
  providerId: string
  customerId: string
  customerName: string
  rating: number // 1-5
  comment: string
  createdAt: number
}

export interface BookingInput {
  providerId: string
  service: Category
  date: string
  time: string
  location: string
  description: string
}
