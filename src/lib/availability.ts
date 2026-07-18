import { CLOSE_HOUR, OPEN_HOUR, SLOT_MINUTES, toISODate } from '../data'
import type { Barber, Booking } from '../types'

/** All bookable start times of a day, e.g. "10:00", "10:30", … */
export const SLOT_TIMES: string[] = (() => {
  const slots: string[] = []
  for (let h = OPEN_HOUR; h < CLOSE_HOUR; h++) {
    for (let m = 0; m < 60; m += SLOT_MINUTES) {
      slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
    }
  }
  return slots
})()

const CLOSE_MINUTES = CLOSE_HOUR * 60

/** "HH:MM" → minutes since midnight. */
export function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

/** Minutes since midnight → "HH:MM". */
export function fromMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

/** Share of demo slots that start out already taken, so an empty demo feels alive. */
const PRE_BOOKED_RATIO = 0.25

/** Deterministic pseudo-random "already busy" slots so the demo feels real. */
export function isPreBooked(barberId: string, date: string, time: string): boolean {
  const str = `${barberId}|${date}|${time}`
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0
  }
  return Math.abs(hash) % 100 < PRE_BOOKED_RATIO * 100
}

interface Interval {
  start: number
  end: number
}

function overlaps(a: Interval, b: Interval): boolean {
  return a.start < b.end && b.start < a.end
}

/**
 * Every minute range the barber is already occupied on that date: real bookings
 * (as long as the booked service takes) plus, in demo mode, the seeded ones.
 */
function busyIntervals(
  barberId: string,
  date: string,
  bookings: Booking[],
  includeDemoBookings: boolean,
): Interval[] {
  const intervals: Interval[] = []

  if (includeDemoBookings) {
    for (const time of SLOT_TIMES) {
      if (isPreBooked(barberId, date, time)) {
        const start = toMinutes(time)
        intervals.push({ start, end: start + SLOT_MINUTES })
      }
    }
  }

  for (const booking of bookings) {
    if (booking.barberId !== barberId || booking.date !== date) continue
    const start = toMinutes(booking.time)
    intervals.push({ start, end: start + booking.durationMin })
  }

  return intervals
}

export type SlotUnavailableReason = 'past' | 'booked' | 'closing'

export interface SlotStatus {
  time: string
  available: boolean
  reason?: SlotUnavailableReason
}

export interface AvailabilityQuery {
  barber: Barber
  date: string
  /** Minutes the chosen service occupies, starting at the slot. */
  durationMin: number
  bookings: Booking[]
  now?: Date
  /**
   * This portfolio build has no backend, so it seeds plausible "already taken"
   * slots. A real deployment would pass only its own bookings and set this false.
   */
  includeDemoBookings?: boolean
}

/**
 * A slot is bookable only if the *whole* appointment fits: it must end before
 * closing time, start in the future, and not overlap anything already booked.
 */
export function getSlotStatuses({
  barber,
  date,
  durationMin,
  bookings,
  now = new Date(),
  includeDemoBookings = true,
}: AvailabilityQuery): SlotStatus[] {
  const busy = busyIntervals(barber.id, date, bookings, includeDemoBookings)
  const isToday = date === toISODate(now)
  const nowMinutes = now.getHours() * 60 + now.getMinutes()

  return SLOT_TIMES.map((time) => {
    const start = toMinutes(time)
    const appointment: Interval = { start, end: start + durationMin }

    if (appointment.end > CLOSE_MINUTES) return { time, available: false, reason: 'closing' }
    if (isToday && start <= nowMinutes) return { time, available: false, reason: 'past' }
    if (busy.some((interval) => overlaps(appointment, interval))) {
      return { time, available: false, reason: 'booked' }
    }
    return { time, available: true }
  })
}

export function isSlotAvailable(query: AvailabilityQuery, time: string): boolean {
  return getSlotStatuses(query).some((slot) => slot.time === time && slot.available)
}

/** Whether a day has at least one slot the chosen service actually fits into. */
export function hasAvailability(query: AvailabilityQuery): boolean {
  if (!query.barber.workDays.includes(new Date(`${query.date}T00:00:00`).getDay())) return false
  return getSlotStatuses(query).some((slot) => slot.available)
}

export function bookingEndsAt(booking: Booking): number {
  const start = new Date(`${booking.date}T${booking.time}:00`)
  return start.getTime() + booking.durationMin * 60_000
}

/** A booking counts as upcoming until the appointment itself has finished. */
export function isUpcoming(booking: Booking, now: Date = new Date()): boolean {
  return bookingEndsAt(booking) > now.getTime()
}
