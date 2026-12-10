import type { PropsWithChildren } from 'react'
import { Navigate, useLocation } from 'react-router-dom'

import { useAuth } from './useAuth'

export function ProtectedRoute({ children }: PropsWithChildren) {
  const { session, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <main className="auth-page">Loading...</main>
  }

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}
