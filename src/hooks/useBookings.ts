import { useCallback, useEffect, useMemo, useState } from 'react'
import { SLOT_MINUTES, getService } from '../data'
import { isUpcoming } from '../lib/availability'
import type { Booking } from '../types'

const STORAGE_KEY = 'trimtime-bookings'

/** Bookings saved before durations were tracked fall back to the catalogue. */
function migrate(raw: unknown): Booking[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter((b): b is Booking => !!b && typeof b === 'object' && typeof b.id === 'string')
    .map((b) => ({
      ...b,
      durationMin: b.durationMin ?? getService(b.serviceId)?.durationMin ?? SLOT_MINUTES,
    }))
}

function load(): Booking[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? migrate(JSON.parse(raw)) : []
  } catch {
    return []
  }
}

export function useBookings() {
  const [bookings, setBookings] = useState<Booking[]>(load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings))
    } catch {
      // Storage full or blocked (private mode) — the app still works in memory.
    }
  }, [bookings])

  const addBooking = useCallback((booking: Booking) => {
    setBookings((prev) => [booking, ...prev])
  }, [])

  const cancelBooking = useCallback((id: string) => {
    setBookings((prev) => prev.filter((b) => b.id !== id))
  }, [])

  const upcomingCount = useMemo(() => bookings.filter((b) => isUpcoming(b)).length, [bookings])

  return { bookings, addBooking, cancelBooking, upcomingCount }
}
