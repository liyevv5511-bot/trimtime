import type { Barber, Service } from './types'

export const SERVICES: Service[] = [
  {
    id: 'classic-cut',
    name: 'Classic Haircut',
    description: 'Precision scissor & clipper cut, wash and style included.',
    durationMin: 45,
    price: 25,
    icon: '✂️',
  },
  {
    id: 'beard-trim',
    name: 'Beard Trim & Shape',
    description: 'Sculpted beard line-up with hot towel finish.',
    durationMin: 30,
    price: 15,
    icon: '🪒',
  },
  {
    id: 'royal-combo',
    name: 'Royal Combo',
    description: 'Haircut + beard trim + black mask. Our best seller.',
    durationMin: 75,
    price: 35,
    icon: '👑',
  },
  {
    id: 'kids-cut',
    name: 'Kids Cut',
    description: 'Patient, friendly cuts for gentlemen under 12.',
    durationMin: 30,
    price: 15,
    icon: '🧢',
  },
  {
    id: 'skin-fade',
    name: 'Skin Fade',
    description: 'Zero fade with razor detailing and styling.',
    durationMin: 60,
    price: 30,
    icon: '💈',
  },
  {
    id: 'grooming',
    name: 'Full Grooming',
    description: 'Cut, beard, brow shaping, mask & facial massage.',
    durationMin: 90,
    price: 50,
    icon: '✨',
  },
]

export const BARBERS: Barber[] = [
  {
    id: 'emil',
    name: 'Emil Hasanov',
    role: 'Master Barber',
    rating: 4.9,
    reviews: 214,
    initials: 'EH',
    workDays: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 'tural',
    name: 'Tural Mammadov',
    role: 'Fade Specialist',
    rating: 4.8,
    reviews: 178,
    initials: 'TM',
    workDays: [2, 3, 4, 5, 6],
  },
  {
    id: 'kanan',
    name: 'Kanan Aliyev',
    role: 'Beard Artist',
    rating: 4.7,
    reviews: 96,
    initials: 'KA',
    workDays: [1, 3, 4, 5, 6],
  },
  {
    id: 'rashad',
    name: 'Rashad Guliyev',
    role: 'Senior Barber',
    rating: 4.9,
    reviews: 301,
    initials: 'RG',
    workDays: [1, 2, 4, 5, 6],
  },
]

export const OPEN_HOUR = 10
export const CLOSE_HOUR = 20
export const SLOT_MINUTES = 30

/** Deterministic pseudo-random "already busy" slots so the demo feels real. */
export function isPreBooked(barberId: string, date: string, time: string): boolean {
  const str = `${barberId}|${date}|${time}`
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0
  }
  return Math.abs(hash) % 10 < 3 // ~30% of slots are taken
}

export function generateSlots(): string[] {
  const slots: string[] = []
  for (let h = OPEN_HOUR; h < CLOSE_HOUR; h++) {
    for (let m = 0; m < 60; m += SLOT_MINUTES) {
      slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
    }
  }
  return slots
}

export function toISODate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`)
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
