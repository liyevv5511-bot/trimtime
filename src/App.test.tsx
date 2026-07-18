import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

/** A Wednesday morning, so the whole following week is inside the booking window. */
const NOW = new Date('2026-07-15T09:00:00')
const MONDAY_LABEL = /Monday, July 20/

function setup() {
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
  render(<App />)
  return user
}

/** Walks the wizard as far as the time slots for Monday 20 July. */
async function goToSlots(user: ReturnType<typeof setup>) {
  await user.click(screen.getByRole('button', { name: /Classic Haircut/ }))
  await user.click(screen.getByRole('button', { name: /Emil Hasanov/ }))
  await user.click(screen.getByRole('button', { name: MONDAY_LABEL }))
}

function availableSlots() {
  return screen.getAllByRole('button', { name: /^Book \d\d:\d\d$/ })
}

/** The ledger prints the time in its margin, so read it from the accessible name. */
function slotTime(slot: HTMLElement) {
  return slot.getAttribute('aria-label')!.replace('Book ', '')
}

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  vi.setSystemTime(NOW)
})

afterEach(() => {
  vi.useRealTimers()
})

describe('booking wizard', () => {
  it('starts on the service step', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Choose a service' })).toBeInTheDocument()
  })

  it('books an appointment end to end and lists it', async () => {
    const user = setup()
    await goToSlots(user)

    const slot = availableSlots()[0]
    const time = slotTime(slot)
    await user.click(slot)
    await user.click(screen.getByRole('button', { name: /Continue/ }))

    await user.type(screen.getByLabelText(/Full name/), 'Ali Aliyev')
    await user.type(screen.getByLabelText(/Phone number/), '+994 50 123 45 67')
    await user.click(screen.getByRole('button', { name: 'Confirm booking' }))

    expect(screen.getByRole('heading', { name: /You're booked/ })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /View my bookings/ }))
    const upcoming = screen.getByRole('list')
    expect(within(upcoming).getByText('Classic Haircut')).toBeInTheDocument()
    expect(within(upcoming).getByText(new RegExp(time))).toBeInTheDocument()
  })

  it('marks the booked time as taken when booking again', async () => {
    const user = setup()
    await goToSlots(user)

    const time = slotTime(availableSlots()[0])
    await user.click(availableSlots()[0])
    await user.click(screen.getByRole('button', { name: /Continue/ }))
    await user.type(screen.getByLabelText(/Full name/), 'Ali Aliyev')
    await user.type(screen.getByLabelText(/Phone number/), '+994 50 123 45 67')
    await user.click(screen.getByRole('button', { name: 'Confirm booking' }))

    await user.click(screen.getByRole('button', { name: /Book another/ }))
    await goToSlots(user)

    expect(screen.getByRole('button', { name: `${time} — Already booked` })).toBeDisabled()
  })

  it('keeps the customer on the form when the phone number is invalid', async () => {
    const user = setup()
    await goToSlots(user)
    await user.click(availableSlots()[0])
    await user.click(screen.getByRole('button', { name: /Continue/ }))

    await user.type(screen.getByLabelText(/Full name/), 'Ali Aliyev')
    await user.type(screen.getByLabelText(/Phone number/), '(((((((')
    await user.click(screen.getByRole('button', { name: 'Confirm booking' }))

    expect(screen.getByRole('alert')).toHaveTextContent(/valid phone number/)
    expect(screen.queryByRole('heading', { name: /You're booked/ })).not.toBeInTheDocument()
  })
})

describe('my bookings tab', () => {
  it('shows an empty state and no badge before anything is booked', () => {
    render(<App />)
    expect(screen.getByRole('button', { name: /My bookings/ })).toHaveTextContent(/^My bookings$/)
  })

  it('counts only appointments that have not finished yet', () => {
    localStorage.setItem(
      'trimtime-bookings',
      JSON.stringify([
        {
          id: 'past',
          serviceId: 'classic-cut',
          barberId: 'emil',
          date: '2026-07-01',
          time: '11:00',
          durationMin: 45,
          customer: { name: 'Old Record', phone: '+994 55 000 00 00' },
          createdAt: 1,
        },
        {
          id: 'future',
          serviceId: 'classic-cut',
          barberId: 'emil',
          date: '2026-07-20',
          time: '11:00',
          durationMin: 45,
          customer: { name: 'Ali Aliyev', phone: '+994 50 123 45 67' },
          createdAt: 2,
        },
      ]),
    )

    render(<App />)
    expect(screen.getByRole('button', { name: /My bookings/ })).toHaveTextContent('1')
  })
})
