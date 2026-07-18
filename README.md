# 💈 TrimTime — Barbershop Booking App

A modern online appointment booking app for barbershops, built with **React + TypeScript + Vite**.
Pick a service, choose your barber, select a date & time slot, and confirm — all in a smooth 4-step wizard.

**🔗 Live Demo: [trimtime-three.vercel.app](https://trimtime-three.vercel.app/)**

## ✨ Features

- **4-step booking wizard** — service → barber → date & time → confirmation, with a visual progress stepper
- **Custom-built calendar** — Monday-first month view, disabled past dates, per-barber working days, 30-day booking window
- **Smart time slots** — 30-minute slots, already-booked and past slots automatically disabled
- **Booking management** — view upcoming bookings, cancel with one click, persisted in `localStorage`
- **Form validation** — name & phone validation with inline error messages
- **Fully typed** — strict TypeScript, no `any`
- **Responsive dark UI** — custom CSS design system, works great on mobile

## 🛠️ Tech Stack

- React 18
- TypeScript (strict mode)
- Vite
- Custom CSS (no UI libraries)

## 🚀 Getting Started

```bash
# install dependencies
npm install

# start dev server
npm run dev

# production build
npm run build
```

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
│   └── MyBookings.tsx     # bookings list with cancel
├── hooks/
│   └── useBookings.ts     # localStorage-backed bookings state
├── data.ts                # services, barbers, slot helpers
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

*Portfolio project — demo data only, no backend required.*
