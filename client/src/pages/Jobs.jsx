import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../api/client'

export function Jobs() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const urlQ = searchParams.get('q') ?? ''

  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError('')
      try {
        const { data } = await api.get('/api/jobs', { params: { q: urlQ || undefined } })
        if (!cancelled) setJobs(data)
      } catch {
        if (!cancelled) {
          setError('Could not load jobs. Is the API running?')
          setJobs([])
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [urlQ])

  function handleSearch(e) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const next = fd.get('q')?.toString().trim() ?? ''
    navigate(next ? `/jobs?q=${encodeURIComponent(next)}` : '/jobs')
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Open roles</h1>
          <p className="muted">Search by keyword across title, description, and location.</p>
        </div>
        <form className="toolbar-search" role="search" onSubmit={handleSearch}>
          <label htmlFor="jobs-q" className="sr-only">
            Search jobs
          </label>
          <input
            id="jobs-q"
            name="q"
            key={urlQ}
            defaultValue={urlQ}
            placeholder="Try “frontend”, “remote”, or “designer”…"
          />
          <button type="submit" className="btn primary">
            Search
          </button>
        </form>
      </header>

      {loading && <p className="muted">Loading…</p>}
      {error && <p className="alert error">{error}</p>}

      {!loading && !error && jobs.length === 0 && (
        <p className="muted">No jobs match that search. Clear filters or seed demo data.</p>
      )}

      <div className="job-list">
        {jobs.map((job) => (
          <article key={job.id} className="job-row card-surface">
            <div>
              <div className="job-row-title">
                <h2>
                  <Link to={`/jobs/${job.id}`}>{job.title}</Link>
                </h2>
                {job.featured && <span className="pill featured">Featured</span>}
              </div>
              <p className="muted small">
                {job.employer.companyName ?? job.employer.name} · {job.location} ·{' '}
                {job.employmentType}
                {job.salaryRange ? ` · ${job.salaryRange}` : ''}
              </p>
              <p className="job-snippet">{job.description.slice(0, 180)}…</p>
            </div>
            <Link className="btn secondary" to={`/jobs/${job.id}`}>
              Details
            </Link>
          </article>
        ))}
      </div>
    </div>
  )
}
