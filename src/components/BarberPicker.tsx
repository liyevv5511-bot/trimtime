import { BARBERS } from '../data'
import type { Barber } from '../types'

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

interface Props {
  selected: Barber | null
  onSelect: (barber: Barber) => void
}

export default function BarberPicker({ selected, onSelect }: Props) {
  return (
    <div className="grid barbers-grid">
      {BARBERS.map((barber) => (
        <button
          key={barber.id}
          type="button"
          className={`card barber-card ${selected?.id === barber.id ? 'selected' : ''}`}
          onClick={() => onSelect(barber)}
        >
          <span className="avatar" aria-hidden>
            {barber.initials}
          </span>
          <span className="barber-name">{barber.name}</span>
          <span className="barber-role">{barber.role}</span>
          <span className="barber-rating">
            ★ {barber.rating.toFixed(1)}
            <span className="muted"> ({barber.reviews} reviews)</span>
          </span>
          <span className="barber-days muted">
            Works: {barber.workDays.map((d) => DAY_NAMES[d]).join(', ')}
          </span>
        </button>
      ))}
    </div>
  )
}
