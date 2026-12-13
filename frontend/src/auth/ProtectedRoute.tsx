import type { PropsWithChildren } from 'react'
import { Navigate, useLocation } from 'react-router-dom'

import { useAuth } from './useAuth'

export function ProtectedRoute({ children }: PropsWithChildren) {
  const { session, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FFFFFF] px-4">
        <div className="flex items-center gap-3 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#111827]">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#E5E7EB] border-t-[#2563EB]" />
          <span>Verifying session…</span>
        </div>
      </main>
    )
  }

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}
