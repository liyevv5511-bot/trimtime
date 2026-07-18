import { useState } from 'react'
import Stepper from './components/Stepper'
import ServicePicker from './components/ServicePicker'
import BarberPicker from './components/BarberPicker'
import Calendar from './components/Calendar'
import TimeSlots from './components/TimeSlots'
import BookingForm from './components/BookingForm'
import MyBookings from './components/MyBookings'
import { useBookings } from './hooks/useBookings'
import { formatDate } from './data'
import type { Barber, Booking, Customer, Service, Step } from './types'

type Tab = 'book' | 'bookings'

export default function App() {
  const { bookings, addBooking, cancelBooking, isSlotTaken } = useBookings()

  const [tab, setTab] = useState<Tab>('book')
  const [step, setStep] = useState<Step>(1)
  const [service, setService] = useState<Service | null>(null)
  const [barber, setBarber] = useState<Barber | null>(null)
  const [date, setDate] = useState<string | null>(null)
  const [time, setTime] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState<Booking | null>(null)

  const reset = () => {
    setStep(1)
    setService(null)
    setBarber(null)
    setDate(null)
    setTime(null)
    setConfirmed(null)
  }

  const handleConfirm = (customer: Customer) => {
    if (!service || !barber || !date || !time) return
    const booking: Booking = {
      id: `bk-${Date.now()}`,
      serviceId: service.id,
      barberId: barber.id,
      date,
      time,
      customer,
      createdAt: Date.now(),
    }
    addBooking(booking)
    setConfirmed(booking)
  }

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <span className="brand-icon" aria-hidden>
            💈
          </span>
          <div>
            <h1>TrimTime</h1>
            <p className="tagline">Barbershop · Book your next cut in seconds</p>
          </div>
        </div>
        <nav className="tabs">
          <button
            type="button"
            className={`tab ${tab === 'book' ? 'active' : ''}`}
            onClick={() => setTab('book')}
          >
            Book now
          </button>
          <button
            type="button"
            className={`tab ${tab === 'bookings' ? 'active' : ''}`}
            onClick={() => setTab('bookings')}
          >
            My bookings
            {bookings.length > 0 && <span className="badge">{bookings.length}</span>}
          </button>
        </nav>
      </header>

      <main>
        {tab === 'bookings' ? (
          <MyBookings bookings={bookings} onCancel={cancelBooking} />
        ) : confirmed ? (
          <div className="success card static">
            <span className="success-icon" aria-hidden>
              ✅
            </span>
            <h2>You're booked!</h2>
            <p>
              {formatDate(confirmed.date)} at <strong>{confirmed.time}</strong> with{' '}
              <strong>{barber?.name}</strong>
            </p>
            <p className="muted">We'll send a reminder to {confirmed.customer.phone}.</p>
            <div className="form-actions center">
              <button type="button" className="btn ghost" onClick={reset}>
                Book another
              </button>
              <button
                type="button"
                className="btn primary"
                onClick={() => {
                  reset()
                  setTab('bookings')
                }}
              >
                View my bookings
              </button>
            </div>
          </div>
        ) : (
          <>
            <Stepper current={step} />

            {step === 1 && (
              <section>
                <h2>Choose a service</h2>
                <ServicePicker
                  selected={service}
                  onSelect={(s) => {
                    setService(s)
                    setStep(2)
                  }}
                />
              </section>
            )}

            {step === 2 && (
              <section>
                <h2>Choose your barber</h2>
                <BarberPicker
                  selected={barber}
                  onSelect={(b) => {
                    setBarber(b)
                    setDate(null)
                    setTime(null)
                    setStep(3)
                  }}
                />
                <div className="form-actions">
                  <button type="button" className="btn ghost" onClick={() => setStep(1)}>
                    ← Back
                  </button>
                </div>
              </section>
            )}

            {step === 3 && barber && (
              <section>
                <h2>Pick a date & time</h2>
                <div className="datetime-layout">
                  <Calendar
                    barber={barber}
                    selectedDate={date}
                    onSelect={(d) => {
                      setDate(d)
                      setTime(null)
                    }}
                  />
                  <div className="slots-panel">
                    {date ? (
                      <>
                        <p className="muted">{formatDate(date)}</p>
                        <TimeSlots
                          barber={barber}
                          date={date}
                          selectedTime={time}
                          isSlotTaken={isSlotTaken}
                          onSelect={setTime}
                        />
                      </>
                    ) : (
                      <p className="muted">Select a date to see available times.</p>
                    )}
                  </div>
                </div>
                <div className="form-actions">
                  <button type="button" className="btn ghost" onClick={() => setStep(2)}>
                    ← Back
                  </button>
                  <button
                    type="button"
                    className="btn primary"
                    disabled={!date || !time}
                    onClick={() => setStep(4)}
                  >
                    Continue →
                  </button>
                </div>
              </section>
            )}

            {step === 4 && service && barber && date && time && (
              <section>
                <h2>Confirm your booking</h2>
                <BookingForm
                  service={service}
                  barber={barber}
                  date={date}
                  time={time}
                  onConfirm={handleConfirm}
                  onBack={() => setStep(3)}
                />
              </section>
            )}
          </>
        )}
      </main>

      <footer className="footer">
        <p className="muted small">
          TrimTime · Demo portfolio project by Ali Aliyev · React + TypeScript + Vite
        </p>
      </footer>
    </div>
  )
}
