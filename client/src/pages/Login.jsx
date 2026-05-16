import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      await login(email, password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.response?.data?.error ?? 'Login failed')
    }
  }

  return (
    <div className="page narrow">
      <div className="card-surface auth-card">
        <h1>Log in</h1>
        <p className="muted small">
          Demo accounts after seeding: <code>employer@demo.jobboard</code> / <code>candidate@demo.jobboard</code> — password{' '}
          <code>DemoPass123!</code>
        </p>
        <form className="stack-form" onSubmit={handleSubmit}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && <p className="alert error">{error}</p>}
          <button type="submit" className="btn primary stretch">
            Continue
          </button>
        </form>
        <p className="muted small center">
          No account? <Link to="/register">Create one</Link>
        </p>
      </div>
    </div>
  )
}
