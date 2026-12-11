import { NavLink, Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Logo } from './Logo'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold transition sm:px-3.5 ${isActive ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-900/5'}`

/** Shell for logged-in pages. Sends anonymous visitors to the login page. */
export function Layout() {
  const { user, isAdmin, logout } = useAuth()
  const location = useLocation()

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-stone-900/5 bg-[#f6f1e7]/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
          <NavLink to="/" aria-label="Home">
            <Logo compact />
          </NavLink>
          <nav className="flex gap-1 sm:ml-6">
            <NavLink to="/" end className={linkClass}>
              Events
            </NavLink>
            <NavLink to="/bookings" className={linkClass}>
              My Bookings
            </NavLink>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold leading-tight">{user.name}</p>
              <p className="text-xs text-stone-500">{isAdmin ? 'Admin' : user.email}</p>
            </div>
            <button type="button" onClick={logout} className="whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold text-stone-600 hover:bg-stone-900/5">
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  )
}
