import { useState } from 'react'
import { toISODate } from '../data'
import type { Barber } from '../types'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

interface Props {
  barber: Barber
  selectedDate: string | null
  onSelect: (isoDate: string) => void
}

export default function Calendar({ barber, selectedDate, onSelect }: Props) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())

  const firstOfMonth = new Date(viewYear, viewMonth, 1)
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  // Monday-first offset
  const offset = (firstOfMonth.getDay() + 6) % 7

  const maxDate = new Date(today)
  maxDate.setDate(maxDate.getDate() + 30)

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11)
      setViewYear(viewYear - 1)
    } else {
      setViewMonth(viewMonth - 1)
    }
  }

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0)
      setViewYear(viewYear + 1)
    } else {
      setViewMonth(viewMonth + 1)
    }
  }

  const cells: (Date | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(viewYear, viewMonth, i + 1)),
  ]

  return (
    <div className="calendar">
      <div className="calendar-header">
        <button type="button" className="icon-btn" onClick={prevMonth} aria-label="Previous month">
          ‹
        </button>
        <span className="calendar-title">
          {MONTHS[viewMonth]} {viewYear}
        </span>
        <button type="button" className="icon-btn" onClick={nextMonth} aria-label="Next month">
          ›
        </button>
      </div>
      <div className="calendar-grid">
        {WEEKDAYS.map((d) => (
          <span key={d} className="calendar-weekday">
            {d}
          </span>
        ))}
        {cells.map((date, i) => {
          if (!date) return <span key={`empty-${i}`} />
          const iso = toISODate(date)
          const disabled =
            date < today || date > maxDate || !barber.workDays.includes(date.getDay())
          const isSelected = selectedDate === iso
          const isToday = date.getTime() === today.getTime()
          return (
            <button
              key={iso}
              type="button"
              disabled={disabled}
              className={`calendar-day ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}`}
              onClick={() => onSelect(iso)}
            >
              {date.getDate()}
            </button>
          )
        })}
      </div>
      <p className="muted small">Bookings open up to 30 days ahead · greyed days are off-days</p>
    </div>
  )
}
