import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api/client'

const statuses = ['SUBMITTED', 'REVIEWING', 'SHORTLISTED', 'REJECTED', 'HIRED']

export function EmployerApplicants() {
  const { jobId } = useParams()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const { data } = await api.get(`/api/applications/job/${jobId}`)
        if (!cancelled) setApplications(data)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [jobId])

  async function updateStatus(applicationId, status) {
    const { data } = await api.patch(`/api/applications/${applicationId}/status`, { status })
    setApplications((prev) => prev.map((a) => (a.id === applicationId ? data : a)))
  }

  const apiOrigin = import.meta.env.VITE_API_URL ?? ''

  return (
    <div className="page dashboard">
      <Link className="text-link back-link" to="/dashboard/employer">
        ← Back to dashboard
      </Link>
      <header className="page-header">
        <div>
          <h1>Applicants</h1>
          <p className="muted">Update statuses — candidates receive email notifications when SMTP is configured.</p>
        </div>
      </header>

      {loading ? (
        <p className="muted">Loading applications…</p>
      ) : applications.length === 0 ? (
        <p className="muted">No applications yet for this job.</p>
      ) : (
        <div className="table-wrap card-surface pad">
          <table className="data-table">
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Cover letter</th>
                <th>Resume</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app.id}>
                  <td>
                    <strong>{app.candidate.name}</strong>
                    <div className="muted small">{app.candidate.email}</div>
                    {app.candidate.skills && (
                      <div className="muted small">Skills: {app.candidate.skills}</div>
                    )}
                  </td>
                  <td className="clamp">{app.coverLetter}</td>
                  <td>
                    {app.resumePath ? (
                      <a href={`${apiOrigin}${app.resumePath}`} target="_blank" rel="noreferrer">
                        Download
                      </a>
                    ) : (
                      <span className="muted">—</span>
                    )}
                  </td>
                  <td>
                    <select
                      value={app.status}
                      onChange={(e) => updateStatus(app.id, e.target.value)}
                      aria-label={`Status for ${app.candidate.name}`}
                    >
                      {statuses.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
