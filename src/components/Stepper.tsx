import type { Step } from '../types'

const STEPS = ['Service', 'Barber', 'Date & Time', 'Confirm']

interface Props {
  current: Step
}

export default function Stepper({ current }: Props) {
  return (
    <ol className="stepper" aria-label="Booking progress">
      {STEPS.map((label, i) => {
        const num = (i + 1) as Step
        const state = num < current ? 'done' : num === current ? 'active' : 'todo'
        return (
          <li key={label} className={`step ${state}`}>
            <span className="step-dot">{state === 'done' ? '✓' : num}</span>
            <span className="step-label">{label}</span>
          </li>
        )
      })}
    </ol>
  )
}
