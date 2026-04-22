import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function AdminRoute({ children }) {
  const { isAuthenticated, user, loading } = useAuth()

  if (loading) return null

  if (!isAuthenticated) return <Navigate to="/" replace />

  const isAdmin = user?.role === 'ADMIN'

  console.log("AUTH DEBUG:", { loading, isAuthenticated, user })

  if (!isAdmin) return <Navigate to="/home" replace />

  return children
}