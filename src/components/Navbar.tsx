import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { LogOut, Moon, Sun, Database, UserCircle2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { store } from '../lib/store'
import Logo from './Logo'
import { useDarkMode } from '../hooks/useDarkMode'

export default function Navbar() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [dark, setDark] = useDarkMode()

  const link = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-1.5 rounded-full text-sm font-semibold font-display transition ${
      isActive
        ? 'text-white bg-gradient-to-r from-fuchsia-500 to-violet-500 shadow-[0_0_14px_rgba(217,70,239,.5)]'
        : 'text-slate-600 hover:text-slate-900 dark:text-cyan-100/80 dark:hover:text-white'
    }`

  return (
    <header className="sticky top-0 z-40 border-b border-indigo-200/40 bg-white/70 backdrop-blur-md dark:border-cyan-400/15 dark:bg-ink/70">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/" aria-label="QuickServe home">
          <Logo />
        </Link>

        {/* Phone: app-style header — just the theme toggle; navigation lives in the bottom tab bar */}
        <button
          onClick={() => setDark(!dark)}
          className="md:hidden rounded-full p-2 text-slate-600 dark:text-cyan-200"
          aria-label="Toggle dark mode"
        >
          {dark ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <nav className="hidden md:flex items-center gap-1 sm:gap-2">
          <NavLink to="/" className={link} end>
            Services
          </NavLink>
          {user?.role === 'customer' && (
            <NavLink to="/dashboard" className={link}>
              My Bookings
            </NavLink>
          )}
          {user?.role === 'provider' && (
            <NavLink to="/provider" className={link}>
              Dashboard
            </NavLink>
          )}

          <button
            onClick={() => setDark(!dark)}
            className="ml-1 rounded-full p-2 text-slate-600 hover:bg-slate-200/60 dark:text-cyan-200 dark:hover:bg-white/10"
            aria-label="Toggle dark mode"
            title="Dark mode"
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {user ? (
            <div className="flex items-center gap-2 pl-1">
              <span className="hidden sm:inline-flex items-center gap-1.5 text-sm text-slate-700 dark:text-slate-200">
                <UserCircle2 size={18} className="text-cyan-500" />
                {user.name}
                <span className="rounded-full border border-cyan-400/50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-cyan-600 dark:text-cyan-300">
                  {user.role}
                </span>
              </span>
              <button
                onClick={async () => {
                  await signOut()
                  navigate('/')
                }}
                className="btn-secondary !px-2 !py-1.5"
                title="Log out"
                aria-label="Log out"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <Link to="/login" state={{ from: location.pathname }} className="btn-primary !py-1.5">
              Log in
            </Link>
          )}
        </nav>
      </div>
      {store.mode === 'local' && (
        <div className="bg-amber-400/15 text-amber-700 dark:text-amber-200 text-xs text-center py-1 flex items-center justify-center gap-1">
          <Database size={12} /> Local demo mode — data persists in this browser. Add Firebase keys to <code>.env</code> to
          use Firestore.
        </div>
      )}
    </header>
  )
}
