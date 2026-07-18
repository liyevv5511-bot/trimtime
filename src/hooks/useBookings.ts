import { useEffect, useState } from 'react'
import type { Booking } from '../types'

const STORAGE_KEY = 'trimtime-bookings'

function load(): Booking[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Booking[]) : []
  } catch {
    return []
  }
}

export function useBookings() {
  const [bookings, setBookings] = useState<Booking[]>(load)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings))
  }, [bookings])

  const addBooking = (booking: Booking) => {
    setBookings((prev) => [booking, ...prev])
  }

  const cancelBooking = (id: string) => {
    setBookings((prev) => prev.filter((b) => b.id !== id))
  }

  const isSlotTaken = (barberId: string, date: string, time: string) =>
    bookings.some((b) => b.barberId === barberId && b.date === date && b.time === time)

  return { bookings, addBooking, cancelBooking, isSlotTaken }
}
