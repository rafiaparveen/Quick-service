import { useEffect, useState } from 'react'
import { Wallet, Star, Briefcase, Inbox } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { store } from '../lib/store'
import type { Booking, BookingStatus, Provider } from '../lib/types'
import { nextActions } from '../lib/rules'
import BookingCard from '../components/BookingCard'
import { burstConfetti } from '../lib/confetti'

const LABEL: Partial<Record<BookingStatus, { text: string; cls: string }>> = {
  Accepted: { text: 'Accept', cls: 'btn-accept' },
  Rejected: { text: 'Reject', cls: 'btn-reject' },
  'In Progress': { text: 'Start work', cls: 'btn-primary' },
  Completed: { text: 'Mark completed', cls: 'btn-success' },
}

function Metric({ icon: Icon, label, value, tone }: { icon: React.ComponentType<{ size?: number }>; label: string; value: string; tone: string }) {
  return (
    <div className="card neon-border p-3 sm:p-4">
      <div className={`inline-flex rounded-lg p-1.5 ${tone}`}>
        <Icon size={16} />
      </div>
      <div className="mt-2 text-xl sm:text-2xl font-bold font-display">{value}</div>
      <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-cyan-200/70">{label}</div>
    </div>
  )
}

export default function ProviderDashboard() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [profile, setProfile] = useState<Provider | undefined>()
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)

  useEffect(() => {
    if (!user?.providerId) return
    store.getProvider(user.providerId).then(setProfile)
    return store.subscribeBookings({ providerId: user.providerId }, setBookings)
  }, [user])

  async function change(b: Booking, next: BookingStatus) {
    if (!user) return
    setBusyId(b.id)
    setError('')
    try {
      await store.updateBookingStatus(user, b.id, next)
      if (next === 'Completed') {
        burstConfetti()
        if (user.providerId) store.getProvider(user.providerId).then(setProfile)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.')
    } finally {
      setBusyId(null)
    }
  }

  const pending = bookings.filter((b) => b.status === 'Pending')
  const active = bookings.filter((b) => b.status === 'Accepted' || b.status === 'In Progress')
  const done = bookings.filter((b) => b.status === 'Completed')
  const history = bookings.filter((b) => b.status === 'Completed' || b.status === 'Rejected')
  const earnings = done.length * (profile?.pricePerHour ?? 0)

  const groups: { title: string; items: Booking[]; empty: string }[] = [
    { title: 'Request queue · Incoming', items: pending, empty: 'No new requests.' },
    { title: 'Active jobs', items: active, empty: 'No active jobs.' },
    { title: 'History', items: history, empty: 'Nothing here yet.' },
  ]

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-300">Provider Dashboard</p>
      <h1 className="text-3xl font-bold">
        Welcome, <span className="neon-text">{user?.name}</span>
      </h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
        {pending.length} request(s) awaiting your response.
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <Metric icon={Wallet} label="Total earnings" value={`Rs ${earnings.toLocaleString()}`} tone="bg-emerald-400/20 text-emerald-500" />
        <Metric icon={Star} label="Avg rating" value={profile ? profile.rating.toFixed(1) : '—'} tone="bg-amber-400/20 text-amber-500" />
        <Metric icon={Briefcase} label="Active jobs" value={String(active.length)} tone="bg-violet-400/20 text-violet-500" />
        <Metric icon={Inbox} label="Pending requests" value={String(pending.length)} tone="bg-cyan-400/20 text-cyan-500" />
      </div>

      {error && <p className="error !text-sm mb-4">{error}</p>}

      {groups.map((g) => (
        <section key={g.title} className="mb-8">
          <h2 className="font-bold mb-3 flex items-center gap-2 text-lg">
            {g.title}
            <span className="rounded-full bg-fuchsia-500/20 text-fuchsia-600 dark:text-fuchsia-300 px-2 text-xs font-bold">
              {g.items.length}
            </span>
          </h2>
          {g.items.length === 0 ? (
            <p className="text-sm text-slate-500">{g.empty}</p>
          ) : (
            <div className="space-y-3">
              {g.items.map((b) => (
                <BookingCard key={b.id} b={b} who="provider">
                  {nextActions(b.status).map((next) => (
                    <button
                      key={next}
                      className={LABEL[next]?.cls}
                      disabled={busyId === b.id}
                      onClick={() => change(b, next)}
                    >
                      {LABEL[next]?.text}
                    </button>
                  ))}
                  {b.status === 'Completed' && (
                    <span className="text-xs text-slate-500 self-center">
                      {b.reviewed ? 'Customer left a review.' : 'Locked — awaiting customer review.'}
                    </span>
                  )}
                </BookingCard>
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  )
}
