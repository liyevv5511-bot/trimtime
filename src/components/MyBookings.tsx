import { BARBERS, SERVICES, formatDate } from '../data'
import type { Booking } from '../types'

interface Props {
  bookings: Booking[]
  onCancel: (id: string) => void
}

export default function MyBookings({ bookings, onCancel }: Props) {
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

  const sorted = [...bookings].sort((a, b) =>
    `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`),
  )

  return (
    <ul className="bookings-list">
      {sorted.map((b) => {
        const service = SERVICES.find((s) => s.id === b.serviceId)
        const barber = BARBERS.find((bb) => bb.id === b.barberId)
        return (
          <li key={b.id} className="booking-row card static">
            <span className="booking-icon" aria-hidden>
              {service?.icon ?? '💈'}
            </span>
            <div className="booking-info">
              <strong>{service?.name ?? 'Service'}</strong>
              <span className="muted">
                {barber?.name ?? 'Barber'} · {formatDate(b.date)} at {b.time}
              </span>
              <span className="muted small">
                {b.customer.name} · {b.customer.phone}
              </span>
            </div>
            <div className="booking-side">
              <span className="price">${service?.price ?? '—'}</span>
              <button type="button" className="btn danger small-btn" onClick={() => onCancel(b.id)}>
                Cancel
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
