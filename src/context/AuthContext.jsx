import { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/index.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [token,   setToken]   = useState(localStorage.getItem('accessToken') || null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  // On first load, if token exists, restore user from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('saps_user')
    if (stored) setUser(JSON.parse(stored))
  }, [])

  const login = async (email, password) => {
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', { email, password })
      const { user: u, accessToken } = data.data
      setUser(u)
      setToken(accessToken)
      localStorage.setItem('accessToken', accessToken)
      localStorage.setItem('saps_user', JSON.stringify(u))
      // Redirect based on role
      navigate(`/${u.role}`)
    } finally {
      setLoading(false)
    }
  }

  const register = async (payload) => {
    setLoading(true)
    try {
      await api.post('/auth/register', payload)
      navigate('/login')
    } finally {
      setLoading(false)
    }
  }

  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } catch (_) { /* ignore */ }
    setUser(null)
    setToken(null)
    localStorage.removeItem('accessToken')
    localStorage.removeItem('saps_user')
    navigate('/login')
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}