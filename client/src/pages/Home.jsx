import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'

export function Home() {
  const navigate = useNavigate()
  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const { data } = await api.get('/api/jobs/featured')
        if (!cancelled) setFeatured(data)
      } catch {
        if (!cancelled) setFeatured([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="page home-page">
      <section className="hero-panel card-surface">
        <div className="hero-copy">
          <p className="eyebrow">JobBoard demo — employers post roles, candidates apply with resumes</p>
          <h1>Hire faster. Apply smarter.</h1>
          <p className="lede">
            Search openings, manage your hiring pipeline, and get email confirmations when applications
            land or statuses change — secured with JWT auth and rate limiting on the API.
          </p>
          <form
            className="hero-search"
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              const q = new FormData(e.currentTarget).get('q')?.toString().trim() ?? ''
              navigate(q ? `/jobs?q=${encodeURIComponent(q)}` : '/jobs')
            }}
          >
            <label htmlFor="home-q" className="sr-only">
              Search jobs
            </label>
            <input id="home-q" name="q" type="search" placeholder="Search by title, location, or skill…" />
            <button type="submit" className="btn primary">
              Search jobs
            </button>
          </form>
          <div className="hero-actions">
            <Link className="btn secondary" to="/jobs">
              Job listings
            </Link>
            <Link className="btn ghost loud-link" to="/jobs">
              Job board FOR DEMO CLICK HERE
            </Link>
          </div>
        </div>
        <div className="hero-aside">
          <div className="stat-grid">
            <div className="stat-card">
              <strong>Employers</strong>
              <span>Post roles & review applicants</span>
            </div>
            <div className="stat-card">
              <strong>Candidates</strong>
              <span>Profiles, applications & status emails</span>
            </div>
            <div className="stat-card">
              <strong>Stack</strong>
              <span>React · Express · PostgreSQL · Prisma</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <h2>Featured roles</h2>
          <Link to="/jobs" className="text-link">
            View all jobs →
          </Link>
        </div>
        {loading ? (
          <p className="muted">Loading featured jobs…</p>
        ) : featured.length === 0 ? (
          <p className="muted">
            No featured listings yet. Start Postgres, run migrations & seed — see README — then refresh.
          </p>
        ) : (
          <div className="job-grid">
            {featured.map((job) => (
              <article key={job.id} className="job-card card-surface">
                <div className="job-card-top">
                  <span className="pill featured">Featured</span>
                  <h3>
                    <Link to={`/jobs/${job.id}`}>{job.title}</Link>
                  </h3>
                  <p className="muted small">
                    {job.employer.companyName ?? job.employer.name} · {job.location}
                  </p>
                </div>
                <Link className="btn ghost stretch" to={`/jobs/${job.id}`}>
                  View role
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
