import { useMemo } from 'react'
import { formatDate, getBarber, getService } from '../data'
import { isUpcoming } from '../lib/availability'
import type { Booking } from '../types'

interface Props {
  bookings: Booking[]
  onCancel: (id: string) => void
}

function byStartTime(a: Booking, b: Booking): number {
  return `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)
}

function BookingRow({ booking, onCancel }: { booking: Booking; onCancel?: () => void }) {
  const service = getService(booking.serviceId)
  const barber = getBarber(booking.barberId)

  return (
    <li className={`booking-row card static ${onCancel ? '' : 'past'}`}>
      <span className="booking-icon" aria-hidden>
        {service?.icon ?? '💈'}
      </span>
      <div className="booking-info">
        <strong>{service?.name ?? 'Service'}</strong>
        <span className="muted">
          {barber?.name ?? 'Barber'} · {formatDate(booking.date)} at {booking.time} ·{' '}
          {booking.durationMin} min
        </span>
        <span className="muted small">
          {booking.customer.name} · {booking.customer.phone}
        </span>
      </div>
      <div className="booking-side">
        <span className="price">${service?.price ?? '—'}</span>
        {onCancel && (
          <button
            type="button"
            className="btn danger small-btn"
            onClick={onCancel}
            aria-label={`Cancel ${service?.name ?? 'booking'} on ${formatDate(booking.date)}`}
          >
            Cancel
          </button>
        )}
      </div>
    </li>
  )
}

export default function MyBookings({ bookings, onCancel }: Props) {
  const { upcoming, past } = useMemo(() => {
    const now = new Date()
    return {
      upcoming: bookings.filter((b) => isUpcoming(b, now)).sort(byStartTime),
      // Most recently finished first.
      past: bookings.filter((b) => !isUpcoming(b, now)).sort((a, b) => byStartTime(b, a)),
    }
  }, [bookings])

  if (bookings.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-icon" aria-hidden>
          💈
        </span>
        <h3>No bookings yet</h3>
        <p className="muted">Book your first appointment and it will show up here.</p>
      </div>
    )
  }

  return (
    <div className="bookings">
      <section>
        <h3>Upcoming</h3>
        {upcoming.length === 0 ? (
          <p className="muted">No upcoming appointments — time for a fresh cut.</p>
        ) : (
          <ul className="bookings-list">
            {upcoming.map((b) => (
              <BookingRow key={b.id} booking={b} onCancel={() => onCancel(b.id)} />
            ))}
          </ul>
        )}
      </section>

      {past.length > 0 && (
        <section>
          <h3>Past</h3>
          <ul className="bookings-list">
            {past.map((b) => (
              <BookingRow key={b.id} booking={b} />
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
