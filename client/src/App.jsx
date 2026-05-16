import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthProvider'
import { Layout } from './components/Layout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Home } from './pages/Home'
import { Jobs } from './pages/Jobs'
import { JobDetail } from './pages/JobDetail'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { EmployerDashboard } from './pages/EmployerDashboard'
import { EmployerApplicants } from './pages/EmployerApplicants'
import { CandidateDashboard } from './pages/CandidateDashboard'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="jobs" element={<Jobs />} />
            <Route path="jobs/:id" element={<JobDetail />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route
              path="dashboard/employer"
              element={
                <ProtectedRoute role="EMPLOYER">
                  <EmployerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="dashboard/employer/jobs/:jobId"
              element={
                <ProtectedRoute role="EMPLOYER">
                  <EmployerApplicants />
                </ProtectedRoute>
              }
            />
            <Route
              path="dashboard/candidate"
              element={
                <ProtectedRoute role="CANDIDATE">
                  <CandidateDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
