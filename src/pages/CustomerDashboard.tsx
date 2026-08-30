import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { store } from '../lib/store'
import type { Booking } from '../lib/types'
import BookingCard from '../components/BookingCard'
import StatusTimeline from '../components/StatusTimeline'
import Stars from '../components/Stars'
import { burstConfetti } from '../lib/confetti'

function ReviewForm({ b, onDone }: { b: Booking; onDone: () => void }) {
  const { user } = useAuth()
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit() {
    if (!user) return
    if (rating < 1) return setError('Please select a star rating.')
    setBusy(true)
    setError('')
    try {
      await store.addReview(user, b.id, rating, comment)
      burstConfetti()
      onDone()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit review.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="w-full rounded-xl border border-emerald-400/40 bg-emerald-400/10 p-3 glow-green">
      <p className="text-sm font-medium mb-1">How was the service? Rate {b.providerName}</p>
      <Stars value={rating} onChange={setRating} />
      <textarea
        className="input mt-2"
        rows={2}
        placeholder="Optional feedback…"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      {error && <p className="error">{error}</p>}
      <button className="btn-success mt-2" onClick={submit} disabled={busy || rating < 1}>
        {busy ? 'Submitting…' : 'Submit review'}
      </button>
    </div>
  )
}

export default function CustomerDashboard() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [open, setOpen] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    return store.subscribeBookings({ customerId: user.uid }, setBookings)
  }, [user])

  const counts = bookings.reduce<Record<string, number>>((acc, b) => ((acc[b.status] = (acc[b.status] ?? 0) + 1), acc), {})

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-300">Customer Dashboard</p>
          <h1 className="text-3xl font-bold">
            My <span className="neon-text">Bookings</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {bookings.length} total · {counts['Pending'] ?? 0} pending · {counts['Completed'] ?? 0} completed
          </p>
        </div>
        <Link to="/" className="btn-primary">
          Book a service
        </Link>
      </div>

      {bookings.length === 0 ? (
        <div className="card p-10 text-center text-slate-500">
          You have no bookings yet.{' '}
          <Link to="/" className="text-indigo-600 underline">
            Browse providers
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <BookingCard key={b.id} b={b} who="customer">
              <div className="w-full">
                <StatusTimeline status={b.status} />
                {b.status === 'Completed' &&
                  (b.reviewed ? (
                    <p className="mt-3 text-sm text-emerald-700 dark:text-emerald-400">✓ You reviewed this booking.</p>
                  ) : open === b.id ? (
                    <div className="mt-3">
                      <ReviewForm b={b} onDone={() => setOpen(null)} />
                    </div>
                  ) : (
                    <button className="btn-success mt-3" onClick={() => setOpen(b.id)}>
                      Leave a review
                    </button>
                  ))}
              </div>
            </BookingCard>
          ))}
        </div>
      )}
    </div>
  )
}
