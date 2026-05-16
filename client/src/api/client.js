import axios from 'axios'

const baseURL = import.meta.env.VITE_API_URL ?? ''

export const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    delete config.headers['Content-Type']
  }
  const token = localStorage.getItem('jobboard_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export function clearAuth() {
  localStorage.removeItem('jobboard_token')
  localStorage.removeItem('jobboard_user')
}
