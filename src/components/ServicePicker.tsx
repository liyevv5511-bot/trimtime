import { SERVICES } from '../data'
import type { Service } from '../types'

interface Props {
  selected: Service | null
  onSelect: (service: Service) => void
}

export default function ServicePicker({ selected, onSelect }: Props) {
  return (
    <div className="grid services-grid">
      {SERVICES.map((service) => (
        <button
          key={service.id}
          type="button"
          className={`card service-card ${selected?.id === service.id ? 'selected' : ''}`}
          onClick={() => onSelect(service)}
        >
          <span className="service-icon" aria-hidden>
            {service.icon}
          </span>
          <span className="service-name">{service.name}</span>
          <span className="service-desc">{service.description}</span>
          <span className="service-meta">
            <span className="chip">{service.durationMin} min</span>
            <span className="price">${service.price}</span>
          </span>
        </button>
      ))}
    </div>
  )
}
