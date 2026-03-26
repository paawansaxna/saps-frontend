import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

export default function ProtectedRoute({ allowedRoles }) {
  const { token, user } = useAuth()

  if (!token) return <Navigate to="/login" replace />
  if (user && allowedRoles && !allowedRoles.includes(user.role))
    return <Navigate to="/login" replace />

  return <Outlet />
}