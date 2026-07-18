import { generateSlots, isPreBooked, toISODate } from '../data'
import type { Barber } from '../types'

interface Props {
  barber: Barber
  date: string
  selectedTime: string | null
  isSlotTaken: (barberId: string, date: string, time: string) => boolean
  onSelect: (time: string) => void
}

export default function TimeSlots({ barber, date, selectedTime, isSlotTaken, onSelect }: Props) {
  const slots = generateSlots()
  const now = new Date()
  const isToday = date === toISODate(now)
  const currentMinutes = now.getHours() * 60 + now.getMinutes()

  return (
    <div className="timeslots">
      {slots.map((time) => {
        const [h, m] = time.split(':').map(Number)
        const pastToday = isToday && h * 60 + m <= currentMinutes
        const taken = isPreBooked(barber.id, date, time) || isSlotTaken(barber.id, date, time)
        const disabled = taken || pastToday
        return (
          <button
            key={time}
            type="button"
            disabled={disabled}
            className={`slot ${selectedTime === time ? 'selected' : ''}`}
            title={taken ? 'Already booked' : undefined}
            onClick={() => onSelect(time)}
          >
            {time}
          </button>
        )
      })}
    </div>
  )
}
