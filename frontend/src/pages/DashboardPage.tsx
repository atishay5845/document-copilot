import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { useAuth } from '../auth/useAuth'
import { BrandLogo } from '../components/ui/BrandLogo'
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
    <div className="min-h-screen bg-[#F8FAFC] text-[#111827]">
      <header className="border-b border-[#E5E7EB] bg-[#FFFFFF]">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="focus:outline-none">
            <BrandLogo size="sm" />
          </Link>
          <div className="flex items-center gap-3">
            <Link
              to="/chats"
              className="inline-flex h-9 items-center rounded-lg bg-[#2563EB] px-3.5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8]"
            >
              Open Workspace
            </Link>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex h-9 items-center rounded-lg border border-[#E5E7EB] bg-white px-3.5 text-sm font-medium text-[#111827] transition-colors hover:bg-[#F8FAFC]"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="mb-6">
          <p className="text-xs font-semibold tracking-wider text-[#2563EB] uppercase">
            Account Status
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#111827]">
            Analyst workspace
          </h1>
        </div>

        <section className="rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] p-6">
          <h2 className="text-sm font-semibold text-[#111827]">
            Backend authentication
          </h2>
          <div className="mt-3 text-sm text-[#64748B]">
            {backendUser ? (
              <p className="inline-flex items-center gap-2 rounded-lg border border-[#DBEAFE] bg-[#EFF6FF] px-3 py-2 text-[#1E3A8A]">
                <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
                <span>
                  Verified as <strong className="font-semibold">{backendUser.email}</strong>
                </span>
              </p>
            ) : error ? (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700">
                {error}
              </p>
            ) : (
              <p className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#E5E7EB] border-t-[#2563EB]" />
                <span>Verifying bearer token...</span>
              </p>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}
