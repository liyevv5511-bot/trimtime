import { describe, expect, it } from 'vitest'
import {
  SLOT_TIMES,
  getSlotStatuses,
  hasAvailability,
  isPreBooked,
  isSlotAvailable,
  isUpcoming,
  toMinutes,
} from './availability'
import { BARBERS } from '../data'
import type { Booking } from '../types'

const emil = BARBERS[0] // works Mon–Sat
const tural = BARBERS[1]

/** A Monday well inside any booking window, so weekday rules stay predictable. */
const MONDAY = '2026-07-20'

function booking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: 'bk-test',
    serviceId: 'classic-cut',
    barberId: emil.id,
    date: MONDAY,
    time: '11:00',
    durationMin: 45,
    customer: { name: 'Test Customer', phone: '+994 50 123 45 67' },
    createdAt: 0,
    ...overrides,
  }
}

/**
 * Rules are tested without the demo seed so results depend only on the inputs;
 * the seed generator is covered separately below.
 */
function statuses(args: {
  durationMin: number
  bookings?: Booking[]
  now?: Date
  barber?: typeof emil
  date?: string
}) {
  return getSlotStatuses({
    barber: args.barber ?? emil,
    date: args.date ?? MONDAY,
    durationMin: args.durationMin,
    bookings: args.bookings ?? [],
    now: args.now ?? new Date('2026-07-01T09:00:00'),
    includeDemoBookings: false,
  })
}

function statusOf(list: ReturnType<typeof statuses>, time: string) {
  const slot = list.find((s) => s.time === time)
  if (!slot) throw new Error(`no slot ${time}`)
  return slot
}

describe('slot generation', () => {
  it('runs from opening to the last slot before closing', () => {
    expect(SLOT_TIMES[0]).toBe('10:00')
    expect(SLOT_TIMES.at(-1)).toBe('19:30')
    expect(SLOT_TIMES).toHaveLength(20)
  })

  it('converts "HH:MM" to minutes since midnight', () => {
    expect(toMinutes('00:00')).toBe(0)
    expect(toMinutes('10:30')).toBe(630)
    expect(toMinutes('19:30')).toBe(1170)
  })
})

describe('an appointment occupies its whole duration', () => {
  // The regression this suite exists for: a booking used to block only its own
  // start time, so overlapping appointments could be double-booked.
  const existing = [booking({ time: '11:00', durationMin: 45 })] // 11:00–11:45

  it('blocks a slot that starts inside the appointment', () => {
    expect(statusOf(statuses({ durationMin: 45, bookings: existing }), '11:30')).toMatchObject({
      available: false,
      reason: 'booked',
    })
  })

  it('blocks an earlier slot whose appointment would run into it', () => {
    // 10:30 + 45min = 11:15, which overlaps 11:00–11:45.
    expect(statusOf(statuses({ durationMin: 45, bookings: existing }), '10:30')).toMatchObject({
      available: false,
      reason: 'booked',
    })
  })

  it('blocks the booked slot itself', () => {
    expect(statusOf(statuses({ durationMin: 45, bookings: existing }), '11:00').available).toBe(
      false,
    )
  })

  it('leaves a slot that ends exactly when the appointment starts', () => {
    // 10:00 + 45min = 10:45, which stops before 11:00 — touching is not overlapping.
    expect(statusOf(statuses({ durationMin: 45, bookings: existing }), '10:00').available).toBe(
      true,
    )
  })

  it('leaves a slot that starts exactly when the appointment ends', () => {
    // 11:45 is not a slot, so 12:00 is the first one clear of 11:00–11:45.
    expect(statusOf(statuses({ durationMin: 45, bookings: existing }), '12:00').available).toBe(
      true,
    )
  })

  it('blocks more slots for a longer service', () => {
    const long = statuses({ durationMin: 90, bookings: existing })
    // 09:xx doesn't exist, so the earliest affected is 10:00 + 90min = 11:30 → overlaps.
    expect(statusOf(long, '10:00').available).toBe(false)
    expect(statusOf(long, '12:00').available).toBe(true)
  })
})

describe('closing time', () => {
  it('offers the last slot that still finishes before closing', () => {
    // 19:00 + 60min = 20:00 exactly.
    expect(statusOf(statuses({ durationMin: 60 }), '19:00').available).toBe(true)
  })

  it('refuses a slot whose appointment would run past closing', () => {
    // 19:30 + 45min = 20:15.
    expect(statusOf(statuses({ durationMin: 45 }), '19:30')).toMatchObject({
      available: false,
      reason: 'closing',
    })
  })

  it('leaves no room at all for a service longer than the working day', () => {
    expect(statuses({ durationMin: 12 * 60 }).every((s) => !s.available)).toBe(true)
  })
})

describe('slots in the past', () => {
  it('refuses slots that have already started today', () => {
    const now = new Date(`${MONDAY}T12:10:00`)
    const list = statuses({ durationMin: 30, now })
    expect(statusOf(list, '12:00')).toMatchObject({ available: false, reason: 'past' })
    expect(statusOf(list, '12:30').available).toBe(true)
  })

  it('does not apply the past rule to other days', () => {
    const now = new Date('2026-07-19T23:00:00')
    expect(statusOf(statuses({ durationMin: 30, now }), '10:00').available).toBe(true)
  })
})

describe('bookings only affect their own barber and date', () => {
  const existing = [booking({ time: '11:00', durationMin: 45 })]

  it('ignores a booking with another barber', () => {
    const list = statuses({ durationMin: 45, bookings: existing, barber: tural })
    expect(statusOf(list, '11:00').available).toBe(true)
  })

  it('ignores a booking on another date', () => {
    const list = statuses({ durationMin: 45, bookings: existing, date: '2026-07-21' })
    expect(statusOf(list, '11:00').available).toBe(true)
  })
})

describe('isSlotAvailable', () => {
  const query = {
    barber: emil,
    date: MONDAY,
    durationMin: 45,
    bookings: [booking({ time: '11:00', durationMin: 45 })],
    now: new Date('2026-07-01T09:00:00'),
    includeDemoBookings: false,
  }

  it('agrees with getSlotStatuses', () => {
    expect(isSlotAvailable(query, '12:00')).toBe(true)
    expect(isSlotAvailable(query, '11:30')).toBe(false)
  })

  it('returns false for a time that is not a slot', () => {
    expect(isSlotAvailable(query, '11:45')).toBe(false)
  })
})

describe('hasAvailability', () => {
  const base = {
    barber: emil,
    durationMin: 45,
    bookings: [],
    now: new Date('2026-07-01T09:00:00'),
    includeDemoBookings: false,
  }

  it('is false on a barber’s day off even when the day is otherwise empty', () => {
    // 2026-07-19 is a Sunday; Emil works Mon–Sat.
    expect(hasAvailability({ ...base, date: '2026-07-19' })).toBe(false)
  })

  it('is true on a working day with an empty schedule', () => {
    expect(hasAvailability({ ...base, date: MONDAY })).toBe(true)
  })

  it('is false once every slot is taken', () => {
    const fullDay = SLOT_TIMES.map((time, i) => booking({ id: `bk-${i}`, time, durationMin: 30 }))
    expect(hasAvailability({ ...base, date: MONDAY, bookings: fullDay })).toBe(false)
  })
})

describe('isUpcoming', () => {
  const b = booking({ date: '2026-07-20', time: '11:00', durationMin: 45 }) // 11:00–11:45

  it('counts a future booking as upcoming', () => {
    expect(isUpcoming(b, new Date('2026-07-20T09:00:00'))).toBe(true)
  })

  it('still counts a booking that is currently under way', () => {
    expect(isUpcoming(b, new Date('2026-07-20T11:30:00'))).toBe(true)
  })

  it('stops counting once the appointment has finished', () => {
    expect(isUpcoming(b, new Date('2026-07-20T11:45:00'))).toBe(false)
    expect(isUpcoming(b, new Date('2026-07-21T09:00:00'))).toBe(false)
  })
})

describe('demo seed', () => {
  it('is stable for the same barber, date and time', () => {
    expect(isPreBooked(emil.id, MONDAY, '10:00')).toBe(isPreBooked(emil.id, MONDAY, '10:00'))
  })

  it('varies across barbers, dates and times', () => {
    const sameDay = SLOT_TIMES.map((t) => isPreBooked(emil.id, MONDAY, t))
    expect(new Set(sameDay).size).toBe(2) // both taken and free slots occur

    const perBarber = BARBERS.map((b) => isPreBooked(b.id, MONDAY, '10:00'))
    expect(new Set(perBarber).size).toBe(2)
  })

  it('leaves most of the day free', () => {
    for (const barber of BARBERS) {
      const taken = SLOT_TIMES.filter((t) => isPreBooked(barber.id, MONDAY, t)).length
      expect(taken).toBeLessThan(SLOT_TIMES.length / 2)
    }
  })
})
