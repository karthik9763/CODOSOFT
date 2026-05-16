import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [role, setRole] = useState('CANDIDATE')
  const [name, setName] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      await register({
        role,
        name,
        email,
        password,
        companyName: role === 'EMPLOYER' ? companyName : undefined,
      })
      navigate(role === 'EMPLOYER' ? '/dashboard/employer' : '/dashboard/candidate', { replace: true })
    } catch (err) {
      const body = err.response?.data?.error
      setError(typeof body === 'string' ? body : 'Could not register — check fields.')
    }
  }

  return (
    <div className="page narrow">
      <div className="card-surface auth-card">
        <h1>Create account</h1>
        <form className="stack-form" onSubmit={handleSubmit}>
          <fieldset className="role-toggle">
            <legend>I am a…</legend>
            <label>
              <input
                type="radio"
                name="role"
                value="CANDIDATE"
                checked={role === 'CANDIDATE'}
                onChange={() => setRole('CANDIDATE')}
              />
              Candidate
            </label>
            <label>
              <input
                type="radio"
                name="role"
                value="EMPLOYER"
                checked={role === 'EMPLOYER'}
                onChange={() => setRole('EMPLOYER')}
              />
              Employer
            </label>
          </fieldset>

          <label htmlFor="name">Full name</label>
          <input id="name" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} />

          {role === 'EMPLOYER' && (
            <>
              <label htmlFor="company">Company name</label>
              <input
                id="company"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required={role === 'EMPLOYER'}
                minLength={2}
              />
            </>
          )}

          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

          <label htmlFor="password">Password (min 8 characters)</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />

          {error && <p className="alert error">{error}</p>}
          <button type="submit" className="btn primary stretch">
            Sign up
          </button>
        </form>
        <p className="muted small center">
          Already registered? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  )
}
