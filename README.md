# 💈 TrimTime — Barbershop Booking App

A modern online appointment booking app for barbershops, built with **React + TypeScript + Vite**.
Pick a service, choose your barber, select a date & time slot, and confirm — all in a smooth 4-step wizard.

**🔗 Live Demo: [trimtime-three.vercel.app](https://trimtime-three.vercel.app/)**

## ✨ Features

- **4-step booking wizard** — service → barber → date & time → confirmation, with a visual progress stepper
- **Duration-aware availability** — an appointment reserves its _full_ length, so booking a 90-minute service blocks every overlapping slot, not just its start time
- **Respects closing time** — a slot is only offered if the whole appointment finishes before the shop closes
- **Custom-built calendar** — Monday-first month view, per-barber working days, navigation clamped to the 30-day booking window, and days with no room left for the chosen service marked as full
- **Booking management** — upcoming and past appointments split apart, cancel with one click, persisted in `localStorage` (with migration for older saved records)
- **Form validation** — digit-counting phone validation and inline, screen-reader-announced errors
- **Race-safe confirmation** — availability is re-checked at submit, in case the slot was taken while the form was open
- **The ledger** — time slots are drawn like a barbershop's paper day-book, so an appointment is rendered as tall as it is long and its real duration is visible at a glance
- **Fully typed** — strict TypeScript, no `any`
- **Light & dark themes** — editorial paper/espresso palette, remembered per visitor, following the system preference by default and applied before first paint so nothing flashes
- **Responsive** — custom CSS design system with no UI libraries, visible focus rings, and `prefers-reduced-motion` respected

## 🛠️ Tech Stack

- React 18
- TypeScript (strict mode)
- Vite 8
- Vitest + Testing Library
- ESLint + Prettier, checked in CI
- Custom CSS (no UI libraries) — Fraunces, Inter and IBM Plex Mono

## 🚀 Getting Started

```bash
# install dependencies
npm install

# start dev server
npm run dev

# production build
npm run build
```

## 🧪 Development

```bash
npm test           # run the test suite
npm run test:watch # re-run tests on change
npm run lint       # eslint
npm run format     # prettier --write
npm run typecheck  # tsc --noEmit
npm run verify     # everything above, as CI runs it
```

The scheduling rules live in `src/lib/` as pure functions with no React or DOM
dependencies, which is what makes them straightforward to test. The suite covers
appointment overlap, closing-time limits, past slots, per-barber isolation and
input validation, plus an end-to-end pass through the booking wizard.

## 📁 Project Structure

```
src/
├── components/
│   ├── Stepper.tsx        # booking progress indicator
│   ├── ServicePicker.tsx  # service selection cards
│   ├── BarberPicker.tsx   # barber selection cards
│   ├── Calendar.tsx       # custom month calendar
│   ├── TimeSlots.tsx      # available time slots grid
│   ├── BookingForm.tsx    # summary + customer form
│   └── MyBookings.tsx     # upcoming & past bookings, with cancel
├── lib/
│   ├── availability.ts    # pure scheduling rules — slot/overlap/closing logic
│   └── validation.ts      # pure customer input validation
├── test/
│   └── setup.ts           # Testing Library + jsdom setup
├── hooks/
│   └── useBookings.ts     # localStorage-backed bookings state
├── data.ts                # services, barbers, shop hours, lookups
├── types.ts               # shared TypeScript types
├── App.tsx                # wizard state & routing between tabs
└── main.tsx
```

## 👤 Author

**Ali Aliyev** — Frontend Developer

- GitHub: [@liyevv5511-bot](https://github.com/liyevv5511-bot)
- LinkedIn: [ali-aliyev](https://www.linkedin.com/in/ali-aliyev-982b88412/)
- Email: liyevv5511@gmail.com

---

_Portfolio project — demo data only, no backend required._
