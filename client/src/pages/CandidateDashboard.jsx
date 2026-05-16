import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../context/useAuth'

const statusTone = {
  SUBMITTED: 'neutral',
  REVIEWING: 'info',
  SHORTLISTED: 'success',
  REJECTED: 'danger',
  HIRED: 'success',
}

function CandidateProfileSection({ user, refreshUser }) {
  const [name, setName] = useState(user.name ?? '')
  const [bio, setBio] = useState(user.bio ?? '')
  const [skills, setSkills] = useState(user.skills ?? '')
  const [msg, setMsg] = useState('')

  async function saveProfile(e) {
    e.preventDefault()
    setMsg('')
    await api.patch('/api/users/me', { name, bio, skills })
    await refreshUser()
    setMsg('Profile saved.')
  }

  return (
    <section className="card-surface">
      <h2>Profile</h2>
      <form className="stack-form" onSubmit={saveProfile}>
        <label htmlFor="cname">Name</label>
        <input id="cname" value={name} onChange={(e) => setName(e.target.value)} required />

        <label htmlFor="cbio">Bio</label>
        <textarea id="cbio" rows={4} value={bio} onChange={(e) => setBio(e.target.value)} />

        <label htmlFor="cskills">Skills (comma-separated)</label>
        <input id="cskills" value={skills} onChange={(e) => setSkills(e.target.value)} />

        {msg && <p className="alert success">{msg}</p>}
        <button type="submit" className="btn secondary">
          Save profile
        </button>
      </form>
    </section>
  )
}

export function CandidateDashboard() {
  const { user, refreshUser } = useAuth()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const { data } = await api.get('/api/applications')
        if (!cancelled) setApplications(data)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const profileKey = `${user.name}|${user.bio ?? ''}|${user.skills ?? ''}`

  return (
    <div className="page dashboard">
      <header className="page-header">
        <div>
          <h1>Candidate dashboard</h1>
          <p className="muted">Keep your profile fresh and track applications.</p>
        </div>
        <Link className="btn secondary" to="/jobs">
          Find jobs
        </Link>
      </header>

      <div className="dashboard-grid">
        <CandidateProfileSection key={profileKey} user={user} refreshUser={refreshUser} />

        <section className="card-surface">
          <h2>My applications</h2>
          {loading ? (
            <p className="muted">Loading…</p>
          ) : applications.length === 0 ? (
            <p className="muted">
              You have not applied yet.{' '}
              <Link className="text-link" to="/jobs">
                Browse openings
              </Link>
              .
            </p>
          ) : (
            <ul className="application-list">
              {applications.map((app) => (
                <li key={app.id} className="application-row card-surface subtle">
                  <div>
                    <strong>{app.job.title}</strong>
                    <div className="muted small">
                      {app.job.employer.companyName ?? app.job.employer.name} · {app.job.location}
                    </div>
                  </div>
                  <span className={`pill status-${statusTone[app.status] ?? 'neutral'}`}>{app.status}</span>
                  <Link className="btn ghost small" to={`/jobs/${app.job.id}`}>
                    View job
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
