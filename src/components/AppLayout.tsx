import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, Search, Refrigerator, CalendarDays, Bookmark } from 'lucide-react'
import { Logo } from './Logo'
import { classNames } from '@/lib/util'

const NAV = [
  { to: '/app', label: 'Home', icon: Home, end: true },
  { to: '/app/search', label: 'Search', icon: Search, end: false },
  { to: '/app/fridge', label: 'Fridge', icon: Refrigerator, end: false },
  { to: '/app/planner', label: 'Planner', icon: CalendarDays, end: false },
  { to: '/app/saved', label: 'Saved', icon: Bookmark, end: false },
]

export function AppLayout() {
  const navigate = useNavigate()
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-bg">
      {/* Top bar */}
      <header className="safe-top sticky top-0 z-30 border-b border-line/70 bg-white/80 backdrop-blur-xl">
        <div className="flex h-14 items-center justify-between px-5">
          <button
            onClick={() => navigate('/app')}
            className="flex items-center gap-2"
            aria-label="ChefMind home"
          >
            <Logo className="h-7 w-7" />
            <span className="font-display text-xl font-semibold tracking-tight">
              ChefMind
            </span>
          </button>
          <NavLink
            to="/app/settings"
            aria-label="Settings & preferences"
            className="grid h-10 w-10 place-items-center rounded-full text-muted hover:bg-primary-soft hover:text-primary"
          >
            <SettingsGlyph />
          </NavLink>
        </div>
      </header>

      {/* Routed content */}
      <main className="flex-1 pb-28 pt-2">
        <Outlet />
      </main>

      {/* Bottom navigation */}
      <nav
        className="safe-bottom fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md border-t border-line bg-white/90 backdrop-blur-xl"
        aria-label="Primary"
      >
        <ul className="flex items-stretch justify-around px-2">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <li key={to} className="flex-1">
              <NavLink
                to={to}
                end={end}
                aria-label={label}
                className="group relative flex flex-col items-center gap-1 px-1 py-2.5"
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="navpill"
                        className="absolute -top-px h-0.5 w-8 rounded-full bg-primary"
                        transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                      />
                    )}
                    <Icon
                      className={classNames(
                        'h-[22px] w-[22px] transition-colors',
                        isActive ? 'text-primary' : 'text-subtle',
                      )}
                      strokeWidth={isActive ? 2.4 : 1.9}
                    />
                    <span
                      className={classNames(
                        'text-[11px] font-medium transition-colors',
                        isActive ? 'text-primary' : 'text-subtle',
                      )}
                    >
                      {label}
                    </span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}

function SettingsGlyph() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  )
}
