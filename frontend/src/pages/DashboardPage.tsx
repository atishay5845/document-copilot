import { useEffect, useState } from 'react'

import { useAuth } from '../auth/useAuth'
import { api } from '../lib/api'

interface AuthUser {
  id: string
  email: string
}

export function DashboardPage() {
  const { session, signOut } = useAuth()
  const [backendUser, setBackendUser] = useState<AuthUser | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    void api
      .get<AuthUser>('/auth/me')
      .then(setBackendUser)
      .catch((caughtError: unknown) => {
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : 'Could not verify session',
        )
      })
  }, [session])

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">Document Copilot</p>
          <h1>Analyst workspace</h1>
        </div>
        <button
          type="button"
          className="secondary-button"
          onClick={() => void signOut()}
        >
          Sign out
        </button>
      </header>

      <section className="status-card">
        <h2>Backend authentication</h2>
        {backendUser ? (
          <p>
            Verified as <strong>{backendUser.email}</strong>
          </p>
        ) : error ? (
          <p className="auth-error">{error}</p>
        ) : (
          <p>Verifying bearer token...</p>
        )}
      </section>
    </main>
  )
}
