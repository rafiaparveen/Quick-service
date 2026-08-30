import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { CATEGORIES, type Category, type Role } from '../lib/types'
import { DEMO_ACCOUNTS } from '../lib/seed'
import Logo from '../components/Logo'

export default function Login() {
  const { signIn, signUp } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from

  const [tab, setTab] = useState<'login' | 'signup'>('login')
  const [role, setRole] = useState<Role>('customer')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [category, setCategory] = useState<Category>('Electrician')
  const [providerLocation, setProviderLocation] = useState('')
  const [price, setPrice] = useState(1000)
  const [experience, setExperience] = useState(1)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const go = (r: Role) => navigate(from ?? (r === 'provider' ? '/provider' : '/'), { replace: true })

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) return setError('Email and password are required.')
    if (password.length < 6) return setError('Password must be at least 6 characters.')
    if (tab === 'signup' && !name.trim()) return setError('Full name is required.')
    if (tab === 'signup' && role === 'provider' && !providerLocation.trim())
      return setError('Service location is required for providers.')
    setBusy(true)
    try {
      const u =
        tab === 'login'
          ? await signIn(email.trim(), password)
          : await signUp({
              name: name.trim(),
              email: email.trim(),
              password,
              role,
              category,
              location: providerLocation.trim(),
              pricePerHour: price,
              experienceYears: experience,
            })
      go(u.role)
    } catch (err) {
      setError(err instanceof Error ? err.message.replace('Firebase: ', '') : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  /** One-click demo: try login, auto-create the account if it doesn't exist yet. */
  async function demo(kind: 'customer' | 'provider') {
    setError('')
    setBusy(true)
    const acc = DEMO_ACCOUNTS[kind]
    try {
      let u
      try {
        u = await signIn(acc.email, acc.password)
      } catch {
        u = await signUp({
          name: acc.name,
          email: acc.email,
          password: acc.password,
          role: kind,
          providerId: kind === 'provider' ? DEMO_ACCOUNTS.provider.providerId : undefined,
          category: 'Electrician',
          location: 'Gulshan-e-Iqbal, Karachi',
          pricePerHour: 1200,
          experienceYears: 8,
        })
      }
      go(u.role)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo login failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <div className="text-center mb-6">
        <Logo size="lg" />
        <p className="text-sm text-slate-500 dark:text-cyan-100/70 mt-2">
          Connecting you with trusted local service experts
        </p>
      </div>

      <div className="card neon-border p-6">
        <div className="grid grid-cols-2 gap-1 rounded-full bg-slate-200/60 p-1 mb-5 dark:bg-white/5">
          {(['login', 'signup'] as const).map((t) => (
            <button
              key={t}
              onClick={() => {
                setTab(t)
                setError('')
              }}
              className={`rounded-full py-1.5 text-sm font-semibold font-display transition ${
                tab === t
                  ? 'text-white bg-gradient-to-r from-cyan-500 to-indigo-500 shadow-[0_0_14px_rgba(34,211,238,.5)]'
                  : 'text-slate-500 dark:text-slate-300'
              }`}
            >
              {t === 'login' ? 'Log In' : 'Sign Up'}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-4" noValidate>
          {tab === 'signup' && (
            <>
              <div>
                <label className="label">I am a</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['customer', 'provider'] as Role[]).map((r) => (
                    <button
                      type="button"
                      key={r}
                      onClick={() => setRole(r)}
                      className={`chip !rounded-xl ${role === r ? 'chip-active' : ''}`}
                    >
                      {r === 'customer' ? 'Customer' : 'Service Provider'}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label" htmlFor="name">
                  Full name
                </label>
                <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
            </>
          )}

          <div>
            <label className="label" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
              required
              minLength={6}
            />
          </div>

          {tab === 'signup' && role === 'provider' && (
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-dashed border-slate-300 p-3 dark:border-slate-700">
              <div className="col-span-2">
                <label className="label">Service category</label>
                <select className="input" value={category} onChange={(e) => setCategory(e.target.value as Category)}>
                  {CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="col-span-2">
                <label className="label">Service location</label>
                <input
                  className="input"
                  placeholder="e.g. Clifton, Karachi"
                  value={providerLocation}
                  onChange={(e) => setProviderLocation(e.target.value)}
                />
              </div>
              <div>
                <label className="label">Rate (Rs/hr)</label>
                <input
                  type="number"
                  min={100}
                  className="input"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                />
              </div>
              <div>
                <label className="label">Experience (yrs)</label>
                <input
                  type="number"
                  min={0}
                  className="input"
                  value={experience}
                  onChange={(e) => setExperience(Number(e.target.value))}
                />
              </div>
            </div>
          )}

          {error && <p className="error !text-sm">{error}</p>}

          <button className="btn-primary w-full" disabled={busy}>
            {busy ? 'Please wait…' : tab === 'login' ? 'Log In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-5 border-t border-indigo-200/40 pt-4 dark:border-cyan-400/15">
          <p className="text-xs text-slate-500 mb-2 text-center">Demo accounts for evaluation</p>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => demo('customer')} className="btn-secondary" disabled={busy}>
              Demo Customer
            </button>
            <button onClick={() => demo('provider')} className="btn-secondary" disabled={busy}>
              Demo Provider
            </button>
          </div>
          <p className="text-[11px] text-slate-400 mt-2 text-center">
            customer@demo.com / provider@demo.com · password: demo1234
          </p>
        </div>
      </div>
    </div>
  )
}
