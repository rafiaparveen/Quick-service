import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Briefcase, MapPin, CheckCircle2 } from 'lucide-react'
import { store } from '../lib/store'
import type { Booking, BookingInput, Provider, Review } from '../lib/types'
import { validateBooking, type FieldErrors } from '../lib/rules'
import { useAuth } from '../context/AuthContext'
import Stars from '../components/Stars'
import { burstConfetti } from '../lib/confetti'
import { DateStrip, TimeSlots } from '../components/DateTimePicker'
import { formatDatePK, formatTime12, formatTimestampPK, slotIsPast } from '../lib/datetime'

export default function ProviderDetails() {
  const { id = '' } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [provider, setProvider] = useState<Provider | null | undefined>(undefined)
  const [reviews, setReviews] = useState<Review[]>([])

  const [form, setForm] = useState<Omit<BookingInput, 'providerId' | 'service'>>({
    date: '',
    time: '',
    location: '',
    description: '',
  })
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [submitError, setSubmitError] = useState('')
  const [busy, setBusy] = useState(false)
  const [created, setCreated] = useState<Booking | null>(null)

  useEffect(() => {
    store.getProvider(id).then((p) => setProvider(p ?? null))
    store.getReviewsForProvider(id).then(setReviews)
  }, [id])

  if (provider === undefined) return <div className="p-10 text-center text-slate-500">Loading…</div>
  if (provider === null)
    return (
      <div className="p-10 text-center">
        <p className="text-slate-500 mb-4">Provider not found.</p>
        <Link to="/" className="btn-primary">
          Back to services
        </Link>
      </div>
    )

  const input: BookingInput = { providerId: provider.id, service: provider.category, ...form }
  const errors: FieldErrors = validateBooking(input)
  const isValid = Object.keys(errors).length === 0
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))
  const blur = (k: string) => () => setTouched((t) => ({ ...t, [k]: true }))
  const showErr = (k: keyof FieldErrors) => touched[k] && errors[k]

  async function submit(e?: FormEvent) {
    e?.preventDefault()
    setTouched({ date: true, time: true, location: true, description: true })
    if (!user) return navigate('/login', { state: { from: `/provider/${id}` } })
    if (!isValid) {
      document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    setBusy(true)
    setSubmitError('')
    try {
      const b = await store.createBooking(user, input)
      setCreated(b)
      burstConfetti({ count: 90 })
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to create booking.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 mb-4">
        <ArrowLeft size={16} /> All services
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Provider profile */}
        <section className="min-w-0 lg:col-span-3 space-y-6">
          <div className="card neon-border overflow-hidden">
            <div className="h-24 sm:h-28 bg-gradient-to-r from-cyan-500/40 via-violet-500/40 to-fuchsia-500/40" />
            <div className="p-4 sm:p-5 -mt-12 sm:-mt-14">
              <div className="flex items-end justify-between gap-3">
                <div className="flex items-end gap-3 sm:gap-4 min-w-0">
                  <img src={provider.photo} alt={provider.name} className="avatar-ring h-20 w-20 sm:h-24 sm:w-24 shrink-0" />
                  <div className="pb-1 min-w-0">
                    <p className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-300">
                      Provider profile
                    </p>
                    <h1 className="text-2xl sm:text-3xl font-bold leading-tight truncate">{provider.name}</h1>
                    <span className="inline-block mt-1 rounded-md bg-fuchsia-500/15 px-2 py-0.5 text-xs font-semibold text-fuchsia-600 dark:text-fuchsia-300">
                      {provider.category}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0 pb-1">
                  <div className="text-xl sm:text-2xl font-bold font-display neon-text whitespace-nowrap">
                    Rs {provider.pricePerHour}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">per hour</div>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1">
                  <Stars value={provider.rating} /> {provider.rating.toFixed(1)} ({provider.reviewCount} reviews)
                </span>
                <span className="flex items-center gap-1">
                  <MapPin size={14} /> {provider.location}
                </span>
                <span className="flex items-center gap-1">
                  <Briefcase size={14} /> {provider.experienceYears} years experience
                </span>
                <span className={provider.available ? 'text-emerald-600 font-medium' : 'text-slate-500'}>
                  ● {provider.available ? 'Available now' : 'Busy'}
                </span>
              </div>
              <p className="mt-4 text-slate-700 dark:text-slate-300">{provider.bio}</p>
            </div>
          </div>

          <div className="card p-5">
            <h2 className="font-semibold mb-3">Customer reviews</h2>
            {reviews.length === 0 ? (
              <p className="text-sm text-slate-500">No reviews yet on this platform.</p>
            ) : (
              <ul className="space-y-3">
                {reviews.map((r) => (
                  <li key={r.id} className="border-b border-slate-100 pb-3 last:border-0 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm">{r.customerName}</span>
                      <Stars value={r.rating} />
                    </div>
                    {r.comment && <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{r.comment}</p>}
                    <p className="text-xs text-slate-400 mt-1">{formatTimestampPK(r.createdAt)}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Booking form */}
        <aside className="min-w-0 lg:col-span-2 self-start lg:sticky lg:top-20" id="booking">
          <div className="card neon-border p-5">
            {created ? (
              <div className="text-center py-4">
                <CheckCircle2 className="mx-auto text-emerald-500" size={48} />
                <h2 className="text-lg font-semibold mt-3">Booking request sent!</h2>
                <p className="text-sm text-slate-500 mt-1">Your booking ID</p>
                <p className="font-mono text-2xl font-bold neon-text">{created.id}</p>
                <p className="text-sm text-slate-500 mt-2">
                  {formatDatePK(created.date, { year: true })} · {formatTime12(created.time)} (PKT)
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  {provider.name} will review your request. Track it on your dashboard.
                </p>
                <div className="mt-4 flex gap-2 justify-center">
                  <Link to="/dashboard" className="btn-primary">
                    Go to My Bookings
                  </Link>
                  <button className="btn-secondary" onClick={() => setCreated(null)}>
                    Book again
                  </button>
                </div>
              </div>
            ) : user?.role === 'provider' ? (
              <p className="text-sm text-slate-500">You are logged in as a provider. Switch to a customer account to book.</p>
            ) : (
              <form onSubmit={submit} noValidate className="space-y-4">
                <h2 className="text-lg font-semibold">Book {provider.name.split(' ')[0]}</h2>

                <div>
                  <label className="label">Service</label>
                  <input className="input bg-slate-50 dark:bg-slate-800" value={provider.category} readOnly />
                </div>
                <div className="min-w-0">
                  <p className="label label-row">
                    <span>Date</span>
                    <span className="normal-case tracking-normal font-normal text-slate-500 dark:text-slate-400">
                      {form.date ? formatDatePK(form.date, { year: true }) : 'Pakistan time (PKT)'}
                    </span>
                  </p>
                  <DateStrip
                    value={form.date}
                    onChange={(v) => {
                      setForm((f) => ({ ...f, date: v, time: f.time && slotIsPast(v, f.time) ? '' : f.time }))
                      setTouched((t) => ({ ...t, date: true }))
                    }}
                  />
                  {showErr('date') && <p className="error">{errors.date}</p>}
                </div>
                <div className="min-w-0">
                  <p className="label label-row">
                    <span>Time slot</span>
                    <span className="normal-case tracking-normal font-normal text-slate-500 dark:text-slate-400">
                      {form.time ? formatTime12(form.time) : '8 AM – 8 PM'}
                    </span>
                  </p>
                  <TimeSlots
                    date={form.date}
                    value={form.time}
                    onChange={(v) => {
                      setForm((f) => ({ ...f, time: v }))
                      setTouched((t) => ({ ...t, time: true }))
                    }}
                  />
                  {showErr('time') && <p className="error">{errors.time}</p>}
                </div>
                <div>
                  <label className="label" htmlFor="location">
                    Location / address
                  </label>
                  <input
                    id="location"
                    className="input"
                    placeholder="House 12, Street 4, Gulshan-e-Iqbal"
                    value={form.location}
                    onChange={set('location')}
                    onBlur={blur('location')}
                  />
                  {showErr('location') && <p className="error">{errors.location}</p>}
                </div>
                <div>
                  <label className="label" htmlFor="description">
                    Describe the problem
                  </label>
                  <textarea
                    id="description"
                    className="input"
                    rows={3}
                    placeholder="e.g. Kitchen lights flicker and one socket sparks when plugged in."
                    value={form.description}
                    onChange={set('description')}
                    onBlur={blur('description')}
                  />
                  {showErr('description') && <p className="error">{errors.description}</p>}
                </div>

                {submitError && <p className="error !text-sm">{submitError}</p>}

                {user ? (
                  <button className="btn-primary w-full" disabled={!isValid || busy}>
                    {busy ? 'Sending…' : 'Send booking request'}
                  </button>
                ) : (
                  <button type="submit" className="btn-primary w-full">
                    Log in to book
                  </button>
                )}
              </form>
            )}
          </div>
        </aside>
      </div>

      {/* Phone: app-style sticky action bar above the tab bar */}
      {!created && user?.role !== 'provider' && (
        <div
          className="md:hidden fixed inset-x-0 z-40 border-t border-cyan-400/15 bg-white/85 px-4 py-2.5 backdrop-blur-lg dark:bg-ink/85"
          style={{ bottom: 'calc(4rem + env(safe-area-inset-bottom))' }}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-lg font-bold font-display neon-text leading-none">Rs {provider.pricePerHour}/hr</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{provider.name}</div>
            </div>
            <button type="button" onClick={() => submit()} disabled={busy} className="btn-primary !px-6">
              {busy ? 'Sending…' : user ? (isValid ? 'Send request' : 'Book now') : 'Log in to book'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
