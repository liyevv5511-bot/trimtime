import { useState } from 'react'
import { formatDate } from '../data'
import type { Barber, Customer, Service } from '../types'

interface Props {
  service: Service
  barber: Barber
  date: string
  time: string
  onConfirm: (customer: Customer) => void
  onBack: () => void
}

export default function BookingForm({ service, barber, date, time, onConfirm, onBack }: Props) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({})

  const validate = () => {
    const next: { name?: string; phone?: string } = {}
    if (name.trim().length < 2) next.name = 'Please enter your full name'
    if (!/^\+?[0-9\s()-]{7,15}$/.test(phone.trim())) next.phone = 'Please enter a valid phone number'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validate()) {
      onConfirm({ name: name.trim(), phone: phone.trim() })
    }
  }

  return (
    <div className="confirm-layout">
      <div className="summary card static">
        <h3>Booking summary</h3>
        <dl>
          <div>
            <dt>Service</dt>
            <dd>
              {service.icon} {service.name}
            </dd>
          </div>
          <div>
            <dt>Barber</dt>
            <dd>{barber.name}</dd>
          </div>
          <div>
            <dt>Date</dt>
            <dd>{formatDate(date)}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>
              {time} · {service.durationMin} min
            </dd>
          </div>
          <div className="total">
            <dt>Total</dt>
            <dd>${service.price}</dd>
          </div>
        </dl>
      </div>

      <form className="booking-form" onSubmit={submit} noValidate>
        <label>
          Full name
          <input
            type="text"
            value={name}
            placeholder="e.g. Ali Aliyev"
            onChange={(e) => setName(e.target.value)}
            aria-invalid={!!errors.name}
          />
          {errors.name && <span className="error">{errors.name}</span>}
        </label>
        <label>
          Phone number
          <input
            type="tel"
            value={phone}
            placeholder="+994 50 123 45 67"
            onChange={(e) => setPhone(e.target.value)}
            aria-invalid={!!errors.phone}
          />
          {errors.phone && <span className="error">{errors.phone}</span>}
        </label>
        <div className="form-actions">
          <button type="button" className="btn ghost" onClick={onBack}>
            ← Back
          </button>
          <button type="submit" className="btn primary">
            Confirm booking
          </button>
        </div>
      </form>
    </div>
  )
}
