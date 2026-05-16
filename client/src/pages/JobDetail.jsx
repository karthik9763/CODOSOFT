import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../context/useAuth'

export function JobDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [coverLetter, setCoverLetter] = useState('')
  const [resume, setResume] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitMsg, setSubmitMsg] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      try {
        const { data } = await api.get(`/api/jobs/${id}`)
        if (!cancelled) setJob(data)
      } catch {
        if (!cancelled) setError('Job not found or API unavailable.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [id])

  useEffect(() => {
    if (!user || user.role !== 'CANDIDATE') return
    let cancelled = false
    ;(async () => {
      try {
        const { data } = await api.get('/api/applications')
        if (!cancelled) setApplications(data)
      } catch {
        /* ignore */
      }
    })()
    return () => {
      cancelled = true
    }
  }, [user, id])

  const alreadyApplied = applications.some((a) => a.jobId === id)

  async function handleApply(e) {
    e.preventDefault()
    setSubmitMsg('')
    if (!user || user.role !== 'CANDIDATE') {
      navigate('/login', { state: { from: `/jobs/${id}` } })
      return
    }
    if (coverLetter.trim().length < 20) {
      setSubmitMsg('Cover letter should be at least 20 characters.')
      return
    }
    setSubmitting(true)
    try {
      const fd = new FormData()
      fd.append('jobId', id)
      fd.append('coverLetter', coverLetter)
      if (resume) fd.append('resume', resume)
      await api.post('/api/applications', fd)
      setSubmitMsg('Application submitted. Check your inbox for confirmation (when SMTP is configured).')
      setCoverLetter('')
      setResume(null)
      const { data } = await api.get('/api/applications')
      setApplications(data)
    } catch (err) {
      const msg = err.response?.data?.error ?? 'Could not submit application.'
      setSubmitMsg(typeof msg === 'string' ? msg : 'Validation failed.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <p className="muted">Loading job…</p>
  if (error || !job) return <p className="alert error">{error || 'Not found.'}</p>

  return (
    <div className="page job-detail">
      <Link className="text-link back-link" to="/jobs">
        ← Back to listings
      </Link>

      <header className="job-detail-header card-surface">
        <div>
          <div className="job-row-title">
            <h1>{job.title}</h1>
            {job.featured && <span className="pill featured">Featured</span>}
          </div>
          <p className="muted">
            {job.employer.companyName ?? job.employer.name} · {job.location} · {job.employmentType}
          </p>
          {job.salaryRange && <p className="salary">{job.salaryRange}</p>}
        </div>
      </header>

      <div className="job-detail-grid">
        <section className="card-surface prose">
          <h2>About this role</h2>
          <p className="job-description">{job.description}</p>
        </section>

        <aside className="card-surface apply-panel">
          <h2>Apply</h2>
          {alreadyApplied ? (
            <p className="muted">
              You have already applied. Track status from your{' '}
              <Link to="/dashboard/candidate">candidate dashboard</Link>.
            </p>
          ) : user?.role === 'EMPLOYER' ? (
            <p className="muted">Employers cannot apply. Switch to a candidate account to try applications.</p>
          ) : (
            <form className="apply-form" onSubmit={handleApply}>
              {!user && (
                <p className="muted small">
                  <Link to="/login">Log in</Link> as a candidate to submit your application.
                </p>
              )}
              <label htmlFor="cover">Cover letter</label>
              <textarea
                id="cover"
                rows={6}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Why are you a great fit?"
                required
                minLength={20}
              />
              <label htmlFor="resume">Resume (PDF or Word, max 5MB)</label>
              <input
                id="resume"
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={(e) => setResume(e.target.files?.[0] ?? null)}
              />
              {submitMsg && <p className={submitMsg.includes('submitted') ? 'alert success' : 'alert error'}>{submitMsg}</p>}
              <button type="submit" className="btn primary stretch" disabled={submitting}>
                {submitting ? 'Submitting…' : user ? 'Submit application' : 'Sign in to apply'}
              </button>
            </form>
          )}
        </aside>
      </div>
    </div>
  )
}
