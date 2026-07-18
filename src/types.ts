export interface Service {
  id: string
  name: string
  description: string
  durationMin: number
  price: number
  icon: string
}

export interface Barber {
  id: string
  name: string
  role: string
  rating: number
  reviews: number
  initials: string
  /** 0 = Sunday … 6 = Saturday */
  workDays: number[]
}

export interface Customer {
  name: string
  phone: string
}

export interface Booking {
  id: string
  serviceId: string
  barberId: string
  /** ISO date, e.g. "2026-07-21" */
  date: string
  /** "HH:MM" */
  time: string
  /**
   * Duration snapshot taken at booking time, so availability stays correct even
   * if the service catalogue changes later.
   */
  durationMin: number
  customer: Customer
  createdAt: number
}

export type Step = 1 | 2 | 3 | 4
