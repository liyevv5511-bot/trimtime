import { useMemo, useState } from 'react'
import { BOOKING_WINDOW_DAYS, startOfToday, toISODate } from '../data'
import { hasAvailability } from '../lib/availability'
import type { Barber, Booking, Service } from '../types'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

type DayState = 'open' | 'off-day' | 'full' | 'past' | 'out-of-range'

const DAY_HINT: Record<DayState, string> = {
  open: '',
  'off-day': '— day off',
  full: '— fully booked',
  past: '— in the past',
  'out-of-range': '— outside the booking window',
}

interface Props {
  barber: Barber
  service: Service
  bookings: Booking[]
  selectedDate: string | null
  onSelect: (isoDate: string) => void
}

export default function Calendar({ barber, service, bookings, selectedDate, onSelect }: Props) {
  const today = useMemo(() => startOfToday(), [])
  const maxDate = useMemo(() => {
    const d = new Date(today)
    d.setDate(d.getDate() + BOOKING_WINDOW_DAYS)
    return d
  }, [today])

  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())

  // Months as a single ordinal so range checks stay readable.
  const monthIndex = viewYear * 12 + viewMonth
  const minMonthIndex = today.getFullYear() * 12 + today.getMonth()
  const maxMonthIndex = maxDate.getFullYear() * 12 + maxDate.getMonth()

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1)
    setViewYear(next.getFullYear())
    setViewMonth(next.getMonth())
  }

  const days = useMemo(() => {
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
    // Monday-first offset
    const offset = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7

    const cells = Array.from({ length: daysInMonth }, (_, i) => {
      const date = new Date(viewYear, viewMonth, i + 1)
      const iso = toISODate(date)

      let state: DayState = 'open'
      if (date < today) state = 'past'
      else if (date > maxDate) state = 'out-of-range'
      else if (!barber.workDays.includes(date.getDay())) state = 'off-day'
      else if (!hasAvailability({ barber, date: iso, durationMin: service.durationMin, bookings }))
        state = 'full'

      return { date, iso, state, isToday: date.getTime() === today.getTime() }
    })

    return { offset, cells }
  }, [viewYear, viewMonth, today, maxDate, barber, service.durationMin, bookings])

  return (
    <div className="calendar">
      <div className="calendar-header">
        <button
          type="button"
          className="icon-btn"
          onClick={() => shiftMonth(-1)}
          disabled={monthIndex <= minMonthIndex}
          aria-label="Previous month"
        >
          ‹
        </button>
        <span className="calendar-title" aria-live="polite">
          {MONTHS[viewMonth]} {viewYear}
        </span>
        <button
          type="button"
          className="icon-btn"
          onClick={() => shiftMonth(1)}
          disabled={monthIndex >= maxMonthIndex}
          aria-label="Next month"
        >
          ›
        </button>
      </div>

      <div className="calendar-grid">
        {WEEKDAYS.map((d) => (
          <span key={d} className="calendar-weekday">
            {d}
          </span>
        ))}
        {Array.from({ length: days.offset }, (_, i) => (
          <span key={`empty-${i}`} />
        ))}
        {days.cells.map(({ date, iso, state, isToday }) => (
          <button
            key={iso}
            type="button"
            disabled={state !== 'open'}
            className={`calendar-day ${selectedDate === iso ? 'selected' : ''} ${
              isToday ? 'today' : ''
            } ${state === 'full' ? 'full' : ''}`}
            aria-label={`${date.toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })} ${DAY_HINT[state]}`.trim()}
            aria-current={isToday ? 'date' : undefined}
            onClick={() => onSelect(iso)}
          >
            {date.getDate()}
          </button>
        ))}
      </div>

      <p className="calendar-note">
        Open for booking up to {BOOKING_WINDOW_DAYS} days ahead. Struck-through days have no room
        left for a {service.durationMin}-minute service.
      </p>
    </div>
  )
}
