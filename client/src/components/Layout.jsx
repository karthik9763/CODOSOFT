import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export function Layout() {
  const { user, logout } = useAuth()

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden />
          JobBoard
        </Link>
        <nav className="nav-links" aria-label="Primary">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
            Home
          </NavLink>
          <NavLink to="/jobs" className={({ isActive }) => (isActive ? 'active' : '')}>
            Browse jobs
          </NavLink>
          {user?.role === 'EMPLOYER' && (
            <NavLink to="/dashboard/employer" className={({ isActive }) => (isActive ? 'active' : '')}>
              Employer
            </NavLink>
          )}
          {user?.role === 'CANDIDATE' && (
            <NavLink to="/dashboard/candidate" className={({ isActive }) => (isActive ? 'active' : '')}>
              Candidate
            </NavLink>
          )}
        </nav>
        <div className="nav-actions">
          {user ? (
            <>
              <span className="muted small hide-mobile">{user.email}</span>
              <button type="button" className="btn ghost" onClick={logout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link className="btn ghost" to="/login">
                Log in
              </Link>
              <Link className="btn primary" to="/register">
                Sign up
              </Link>
            </>
          )}
        </div>
      </header>

      <main className="main-content">
        <Outlet />
      </main>

      <footer className="footer">
        <p>
          Demo job board — React + Node + PostgreSQL. Email alerts via SMTP when configured.
        </p>
      </footer>
    </div>
  )
}
