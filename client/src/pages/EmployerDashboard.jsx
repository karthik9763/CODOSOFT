import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../context/useAuth'

function EmployerAccountSection({ user, refreshUser }) {
  const [name, setName] = useState(user.name ?? '')
  const [companyName, setCompanyName] = useState(user.companyName ?? '')
  const [profileMsg, setProfileMsg] = useState('')

  async function saveProfile(e) {
    e.preventDefault()
    setProfileMsg('')
    await api.patch('/api/users/me', { name, companyName })
    await refreshUser()
    setProfileMsg('Profile updated.')
  }

  return (
    <section className="card-surface">
      <h2>Account</h2>
      <form className="stack-form" onSubmit={saveProfile}>
        <label htmlFor="ename">Your name</label>
        <input id="ename" value={name} onChange={(e) => setName(e.target.value)} required />

        <label htmlFor="ecompany">Company</label>
        <input id="ecompany" value={companyName} onChange={(e) => setCompanyName(e.target.value)} required />

        {profileMsg && <p className="alert success">{profileMsg}</p>}
        <button type="submit" className="btn secondary">
          Save profile
        </button>
      </form>
    </section>
  )
}

export function EmployerDashboard() {
  const { user, refreshUser } = useAuth()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [salaryRange, setSalaryRange] = useState('')
  const [employmentType, setEmploymentType] = useState('Full-time')
  const [featured, setFeatured] = useState(false)
  const [jobSuccess, setJobSuccess] = useState('')
  const [jobError, setJobError] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const { data } = await api.get('/api/jobs/mine/list')
        if (!cancelled) setJobs(data)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  async function createJob(e) {
    e.preventDefault()
    setJobSuccess('')
    setJobError('')
    try {
      const { data } = await api.post('/api/jobs', {
        title,
        description,
        location,
        salaryRange: salaryRange || undefined,
        employmentType,
        featured,
      })
      setJobs((prev) => [data, ...prev])
      setTitle('')
      setDescription('')
      setLocation('')
      setSalaryRange('')
      setEmploymentType('Full-time')
      setFeatured(false)
      setJobSuccess('Job posted.')
    } catch (err) {
      const body = err.response?.data?.error
      setJobError(typeof body === 'string' ? body : 'Could not create job. Check required fields.')
    }
  }

  async function removeJob(id) {
    if (!window.confirm('Delete this job and its applications?')) return
    await api.delete(`/api/jobs/${id}`)
    setJobs((prev) => prev.filter((j) => j.id !== id))
  }

  const profileKey = `${user.name}|${user.companyName ?? ''}`

  return (
    <div className="page dashboard">
      <header className="page-header">
        <div>
          <h1>Employer dashboard</h1>
          <p className="muted">Manage your company profile and published openings.</p>
        </div>
      </header>

      <div className="dashboard-grid">
        <EmployerAccountSection key={profileKey} user={user} refreshUser={refreshUser} />

        <section className="card-surface">
          <h2>Post a job</h2>
          <form className="stack-form" onSubmit={createJob}>
            <label htmlFor="jtitle">Title</label>
            <input id="jtitle" value={title} onChange={(e) => setTitle(e.target.value)} required minLength={3} />

            <label htmlFor="jdesc">Description</label>
            <textarea
              id="jdesc"
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              minLength={20}
            />

            <label htmlFor="jloc">Location</label>
            <input id="jloc" value={location} onChange={(e) => setLocation(e.target.value)} required />

            <label htmlFor="jsalary">Salary range (optional)</label>
            <input id="jsalary" value={salaryRange} onChange={(e) => setSalaryRange(e.target.value)} />

            <label htmlFor="jtype">Employment type</label>
            <select id="jtype" value={employmentType} onChange={(e) => setEmploymentType(e.target.value)}>
              <option>Full-time</option>
              <option>Part-time</option>
              <option>Contract</option>
              <option>Internship</option>
            </select>

            <label className="checkbox-row">
              <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
              Feature on homepage carousel
            </label>

            {jobSuccess && <p className="alert success">{jobSuccess}</p>}
            {jobError && <p className="alert error">{jobError}</p>}
            <button type="submit" className="btn primary">
              Publish job
            </button>
          </form>
        </section>
      </div>

      <section className="card-surface">
        <h2>Your listings</h2>
        {loading ? (
          <p className="muted">Loading…</p>
        ) : jobs.length === 0 ? (
          <p className="muted">No jobs yet — publish your first role above.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Location</th>
                  <th>Applicants</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td>{job.title}</td>
                    <td>{job.location}</td>
                    <td>{job._count?.applications ?? 0}</td>
                    <td className="actions">
                      <Link className="btn ghost small" to={`/dashboard/employer/jobs/${job.id}`}>
                        Applicants
                      </Link>
                      <button type="button" className="btn danger ghost small" onClick={() => removeJob(job.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
