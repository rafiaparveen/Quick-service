import { NavLink, useLocation } from 'react-router-dom'
import { Home, CalendarCheck, LayoutDashboard, UserCircle2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

/** Native-app style tab bar — visible on phones only (md:hidden). */
export default function BottomNav() {
  const { user } = useAuth()
  const location = useLocation()
  // remember where the user was so login can return them there
  const returnTo = location.pathname.startsWith('/login') || location.pathname.startsWith('/account') ? undefined : location.pathname

  const tabs = [
    { to: '/', label: 'Home', icon: Home, end: true, state: undefined as { from?: string } | undefined },
    user?.role === 'provider'
      ? { to: '/provider', label: 'Jobs', icon: LayoutDashboard, end: false, state: undefined }
      : { to: '/dashboard', label: 'Bookings', icon: CalendarCheck, end: false, state: undefined },
    user
      ? { to: '/account', label: 'Account', icon: UserCircle2, end: false, state: undefined }
      : { to: '/login', label: 'Log in', icon: UserCircle2, end: false, state: { from: returnTo } },
  ]

  return (
    <nav
      className="md:hidden fixed inset-x-0 bottom-0 z-50 border-t border-cyan-400/15 bg-white/85 backdrop-blur-lg dark:bg-ink/85"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="Primary"
    >
      <ul className="grid h-16 grid-cols-3">
        {tabs.map(({ to, label, icon: Icon, end, state }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              state={state}
              className={({ isActive }) =>
                `flex h-16 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold font-display transition ${
                  isActive ? 'text-cyan-500 dark:text-cyan-300' : 'text-slate-500 dark:text-slate-400'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`flex h-8 w-14 items-center justify-center rounded-2xl transition ${
                      isActive ? 'bg-gradient-to-r from-cyan-500/20 to-fuchsia-500/20 shadow-[0_0_14px_rgba(34,211,238,.35)]' : ''
                    }`}
                  >
                    <Icon size={20} />
                  </span>
                  {label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
