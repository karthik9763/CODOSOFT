import { useCallback, useMemo, useState } from 'react'
import { api, clearAuth } from '../api/client'
import { AuthStateContext } from './auth-context'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('jobboard_user')
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  })

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/api/auth/login', { email, password })
    localStorage.setItem('jobboard_token', data.token)
    localStorage.setItem('jobboard_user', JSON.stringify(data.user))
    setUser(data.user)
    return data.user
  }, [])

  const register = useCallback(async (payload) => {
    const { data } = await api.post('/api/auth/register', payload)
    localStorage.setItem('jobboard_token', data.token)
    localStorage.setItem('jobboard_user', JSON.stringify(data.user))
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(() => {
    clearAuth()
    setUser(null)
  }, [])

  const refreshUser = useCallback(async () => {
    const { data } = await api.get('/api/users/me')
    localStorage.setItem('jobboard_user', JSON.stringify(data))
    setUser(data)
    return data
  }, [])

  const value = useMemo(
    () => ({ user, login, register, logout, refreshUser }),
    [user, login, register, logout, refreshUser],
  )

  return <AuthStateContext.Provider value={value}>{children}</AuthStateContext.Provider>
}
