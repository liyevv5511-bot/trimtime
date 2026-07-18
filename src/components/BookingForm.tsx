import { useState } from 'react'
import { formatDate } from '../data'
import { validateCustomer } from '../lib/validation'
import type { CustomerErrors } from '../lib/validation'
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
  const [errors, setErrors] = useState<CustomerErrors>({})

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const customer: Customer = { name: name.trim(), phone: phone.trim() }
    const next = validateCustomer(customer)
    setErrors(next)
    if (Object.keys(next).length === 0) onConfirm(customer)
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
            autoComplete="name"
            onChange={(e) => setName(e.target.value)}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'name-error' : undefined}
          />
          {errors.name && (
            <span className="error" id="name-error" role="alert">
              {errors.name}
            </span>
          )}
        </label>
        <label>
          Phone number
          <input
            type="tel"
            value={phone}
            placeholder="+994 50 123 45 67"
            autoComplete="tel"
            onChange={(e) => setPhone(e.target.value)}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? 'phone-error' : undefined}
          />
          {errors.phone && (
            <span className="error" id="phone-error" role="alert">
              {errors.phone}
            </span>
          )}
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
