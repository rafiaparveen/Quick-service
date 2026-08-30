# QuickServe — Local Service Booking (Hackathon Task C)

A focused MVP that connects customers with local service providers.

**Core flow:** Customer → Browse → Book → Provider Accepts → In Progress → Completed → Review

## Tech stack

- React 19 + TypeScript (Vite)
- React Router v7
- Tailwind CSS v4 (dark mode included)
- Firebase Auth + Cloud Firestore (with an automatic **local demo mode** fallback when no Firebase keys are set)
- Lucide icons

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
```

With no `.env` the app runs in **local demo mode** — all data (accounts, bookings, reviews) is persisted in
`localStorage`, so refreshing never loses data and the full workflow can be evaluated instantly.

### Connect Firebase (recommended for submission)

1. Create a Firebase project → enable **Authentication → Email/Password** and **Firestore Database**.
2. Copy `.env.example` to `.env` and fill in the web-app keys.
3. Deploy the rules: paste `firestore.rules` into Firestore → Rules.
4. `npm run dev`. The 8 seed providers are written to Firestore automatically on first load.

## Demo credentials

Click **Demo Customer** or **Demo Provider** on the login page — the accounts are created on first use.

| Role     | Email               | Password  |
| -------- | ------------------- | --------- |
| Customer | `customer@demo.com` | `demo1234` |
| Provider | `provider@demo.com` | `demo1234` |

> Tip for the demo video: open the customer in one browser window and the provider in another (or an incognito
> window) — the provider dashboard updates live as the customer books.

## Feature checklist (mandatory)

- [x] Responsive services page with 8 provider cards
- [x] Real-time search (name / location / service) + category filter chips
- [x] Provider details page: name, service, location, experience, price, rating, bio, reviews (`/provider/:id`)
- [x] Customer & provider registration/login (Firebase Auth or local fallback), role-based routes
- [x] Booking form: service, date, time, location, description — inline validation, submit disabled until valid
- [x] Unique booking ID (`BK-XXXXXXX`) on every booking
- [x] Customer dashboard with status timeline (Pending → Accepted → In Progress → Completed)
- [x] Provider dashboard: incoming requests, active jobs, history
- [x] Accept / Reject pending bookings; Accepted → In Progress → Completed
- [x] 1–5 star review after completion; provider rating updates live
- [x] Persistence across refresh (Firestore or localStorage)

### Business rules (enforced in `src/lib/rules.ts`, not just the UI)

| Rule                                          | Enforcement                                              |
| --------------------------------------------- | -------------------------------------------------------- |
| Unique booking ID                             | `generateBookingId()` — time-ordered + random            |
| Required fields validated before submission   | `validateBooking()` runs on the client *and* in the store |
| No review before Completed                    | `assertCanReview()`                                      |
| Max one review per booking                    | `booking.reviewed` flag checked in a Firestore transaction |
| Rejected cannot move to In Progress           | Transition table — `Rejected: []`                        |
| Completed cannot be edited                    | Transition table — `Completed: []` + Firestore rules     |

### Bonus

- Dark mode toggle (persisted)
- Provider availability indicator
- Live dashboard sync (Firestore `onSnapshot` / storage events)

## Deployment

Works out-of-the-box on **Vercel** (`vercel.json`) or **Netlify** (`public/_redirects`) — both include the SPA rewrite.
Set the `VITE_FIREBASE_*` variables in the hosting dashboard.

```bash
npm run build      # outputs to dist/
```

## Project structure

```
src/
  lib/
    types.ts       # domain models
    rules.ts       # business rules: transitions, validation, booking ID
    seed.ts        # 8 seed providers + demo accounts
    firebase.ts    # Firebase init (only when configured)
    store.ts       # DataStore interface → FirebaseStore | LocalStore
  context/AuthContext.tsx
  components/      # Navbar, ProviderCard, BookingCard, StatusBadge, StatusTimeline, Stars, ProtectedRoute
  pages/           # Home, Login, ProviderDetails, CustomerDashboard, ProviderDashboard
```

## AI tools declaration

This project was scaffolded and implemented with the assistance of **Claude Code (Anthropic)**. All generated code
was reviewed, type-checked and built before submission.
