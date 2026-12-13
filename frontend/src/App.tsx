import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'

import { ProtectedRoute } from './auth/ProtectedRoute'
import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { SignUp } from './pages/SignUp'

const ChatPage = lazy(() =>
  import('./pages/ChatPage').then(({ ChatPage: page }) => ({ default: page })),
)

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
      <Route
        path="/chats/:threadId?"
        element={
          <ProtectedRoute>
            <Suspense
              fallback={
                <main className="flex min-h-screen items-center justify-center bg-[#FFFFFF] px-4">
                  <div className="flex items-center gap-3 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#111827]">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#E5E7EB] border-t-[#2563EB]" />
                    <span>Opening workspace…</span>
                  </div>
                </main>
              }
            >
              <ChatPage />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
