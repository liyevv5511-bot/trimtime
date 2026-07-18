import { useMemo } from 'react'
import { SLOT_MINUTES } from '../data'
import { SLOT_TIMES, fromMinutes, getSlotStatuses, toMinutes } from '../lib/availability'
import type { SlotStatus, SlotUnavailableReason } from '../lib/availability'
import type { Barber, Booking, Service } from '../types'

const REASON_LABEL: Record<SlotUnavailableReason, string> = {
  past: 'Already passed',
  booked: 'Already booked',
  closing: 'Not enough time before closing',
}

/** Terse version for the ledger margin, where space is tight. */
const REASON_NOTE: Record<SlotUnavailableReason, string> = {
  past: 'Passed',
  booked: 'Booked',
  closing: 'Too late',
}

interface Props {
  barber: Barber
  service: Service
  date: string
  bookings: Booking[]
  selectedTime: string | null
  onSelect: (time: string) => void
}

export default function TimeSlots({
  barber,
  service,
  date,
  bookings,
  selectedTime,
  onSelect,
}: Props) {
  const slots: SlotStatus[] = useMemo(
    () => getSlotStatuses({ barber, date, durationMin: service.durationMin, bookings }),
    [barber, date, service.durationMin, bookings],
  )

  const openCount = slots.filter((s) => s.available).length

  if (openCount === 0) {
    return (
      <p className="slots-empty">
        No opening long enough for {service.name} ({service.durationMin} min) with{' '}
        {barber.name.split(' ')[0]} on this day. Try another date or barber.
      </p>
    )
  }

  const selectedIndex = selectedTime ? SLOT_TIMES.indexOf(selectedTime) : -1
  const rowSpan = service.durationMin / SLOT_MINUTES

  return (
    <>
      <div className="ledger">
        <ol className="ledger-rows">
          {slots.map(({ time, available, reason }) => (
            <li key={time} className="ledger-row">
              <span className="ledger-time">{time}</span>
              <button
                type="button"
                disabled={!available}
                className="ledger-slot"
                title={reason ? REASON_LABEL[reason] : undefined}
                aria-label={available ? `Book ${time}` : `${time} — ${REASON_LABEL[reason!]}`}
                onClick={() => onSelect(time)}
              >
                {reason && <span className="ledger-note">{REASON_NOTE[reason]}</span>}
              </button>
            </li>
          ))}

          {/* The appointment is drawn as tall as it is long. */}
          {selectedIndex >= 0 && selectedTime && (
            <div
              className="ledger-selection"
              style={{
                top: `calc(${selectedIndex} * var(--row-h))`,
                height: `calc(${rowSpan} * var(--row-h))`,
              }}
            >
              <strong>{service.name}</strong>
              <span>
                {selectedTime}–{fromMinutes(toMinutes(selectedTime) + service.durationMin)} ·{' '}
                {service.durationMin} min
              </span>
            </div>
          )}
        </ol>
      </div>

      <p className="ledger-legend">
        <span>
          {openCount} opening{openCount === 1 ? '' : 's'} left
        </span>
        <span>Hatched rows are taken</span>
      </p>
    </>
  )
}
