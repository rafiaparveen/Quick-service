import type { Booking, BookingInput, BookingStatus, Role } from './types'
import { slotIsPast, todayPK } from './datetime'

/**
 * Business rules — enforced in logic, not only in the UI.
 * These are the single source of truth for what a status may move to.
 */
const TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  Pending: ['Accepted', 'Rejected'],
  Accepted: ['In Progress'],
  'In Progress': ['Completed'],
  Rejected: [], // rule: a rejected booking cannot be moved to In Progress (or anywhere)
  Completed: [], // rule: a completed booking cannot be edited
}

export function canTransition(from: BookingStatus, to: BookingStatus): boolean {
  return TRANSITIONS[from].includes(to)
}

export function nextActions(status: BookingStatus): BookingStatus[] {
  return TRANSITIONS[status]
}

export function assertTransition(booking: Booking, to: BookingStatus, actor: Role) {
  if (actor !== 'provider') throw new Error('Only the provider can change booking status.')
  if (!canTransition(booking.status, to)) {
    throw new Error(`Cannot move a booking from "${booking.status}" to "${to}".`)
  }
}

export function assertCanReview(booking: Booking, actorId: string) {
  if (booking.customerId !== actorId) throw new Error('Only the booking customer can review it.')
  if (booking.status !== 'Completed') throw new Error('You can only review a completed booking.')
  if (booking.reviewed) throw new Error('This booking has already been reviewed.')
}

export function assertRating(rating: number) {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new Error('Rating must be a whole number between 1 and 5.')
  }
}

/** Unique booking ID like BK-K3F9A2 (time-ordered base36 + random suffix). */
export function generateBookingId(): string {
  const t = Date.now().toString(36).slice(-4).toUpperCase()
  const r = Math.random().toString(36).slice(2, 5).toUpperCase()
  return `BK-${t}${r}`
}

export type FieldErrors = Partial<Record<keyof BookingInput, string>>

export function validateBooking(input: BookingInput): FieldErrors {
  const errors: FieldErrors = {}
  if (!input.service) errors.service = 'Service is required.'
  if (!input.date) errors.date = 'Date is required.'
  else if (input.date < todayPK()) errors.date = 'Date cannot be in the past.'
  if (!input.time) errors.time = 'Time is required.'
  else if (input.date && slotIsPast(input.date, input.time)) errors.time = 'That time slot has already passed.'
  if (!input.location.trim() || input.location.trim().length < 5)
    errors.location = 'Please enter a full address (min 5 characters).'
  if (!input.description.trim() || input.description.trim().length < 10)
    errors.description = 'Describe the problem (min 10 characters).'
  return errors
}
