import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LogOut, Moon, Sun, Mail, ShieldCheck, Database, Briefcase } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useDarkMode } from '../hooks/useDarkMode'
import { store } from '../lib/store'
import Logo from '../components/Logo'

export default function Account() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [dark, setDark] = useDarkMode()

  return (
    <div className="mx-auto max-w-md px-4 py-8">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-300">Account</p>
      <h1 className="text-3xl font-bold mb-5">
        {user ? (
          <>
            Hi, <span className="neon-text">{user.name.split(' ')[0]}</span>
          </>
        ) : (
          'Welcome'
        )}
      </h1>

      {user ? (
        <div className="card neon-border p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-fuchsia-500 text-xl font-bold text-white font-display shadow-[0_0_16px_rgba(34,211,238,.5)]">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="font-bold truncate">{user.name}</div>
              <div className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1 truncate">
                <Mail size={14} /> {user.email}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <ShieldCheck size={16} className="text-emerald-500" />
            Role:{' '}
            <span className="rounded-full border border-cyan-400/50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-cyan-600 dark:text-cyan-300">
              {user.role}
            </span>
          </div>
          {user.role === 'provider' && (
            <Link to="/provider" className="btn-secondary w-full">
              <Briefcase size={16} /> Open provider dashboard
            </Link>
          )}
          {user.role === 'customer' && (
            <Link to="/dashboard" className="btn-secondary w-full">
              My bookings
            </Link>
          )}
        </div>
      ) : (
        <div className="card neon-border p-6 text-center space-y-4">
          <Logo size="lg" />
          <p className="text-sm text-slate-500 dark:text-slate-300">Log in to book services and track your requests.</p>
          <Link to="/login" state={{ from: (location.state as { from?: string } | null)?.from }} className="btn-primary w-full">
            Log in / Sign up
          </Link>
        </div>
      )}

      <div className="card mt-4 divide-y divide-cyan-400/10">
        <button
          onClick={() => setDark(!dark)}
          className="flex w-full items-center justify-between px-5 py-4 text-sm font-medium"
        >
          <span className="flex items-center gap-2">
            {dark ? <Moon size={18} className="text-violet-400" /> : <Sun size={18} className="text-amber-500" />}
            Dark mode
          </span>
          <span
            className={`relative h-6 w-11 rounded-full transition ${dark ? 'bg-gradient-to-r from-cyan-500 to-fuchsia-500' : 'bg-slate-300'}`}
            aria-hidden="true"
          >
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${dark ? 'left-[22px]' : 'left-0.5'}`} />
          </span>
        </button>
        {store.mode === 'local' && (
          <div className="flex items-center gap-2 px-5 py-4 text-sm text-amber-600 dark:text-amber-300">
            <Database size={18} /> Local demo mode — data is saved in this browser only
          </div>
        )}
        {user && (
          <button
            onClick={async () => {
              await signOut()
              navigate('/')
            }}
            className="flex w-full items-center gap-2 px-5 py-4 text-sm font-semibold text-rose-500"
          >
            <LogOut size={18} /> Log out
          </button>
        )}
      </div>
    </div>
  )
}
