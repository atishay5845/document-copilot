import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { AuthSplitLayout } from '../components/auth/AuthSplitLayout'
import { ChatIcon } from '../components/chat/ChatIcon'
import { supabase } from '../lib/supabase'

export function SignUp() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setMessage('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setIsSubmitting(true)

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
        },
      })

      if (signUpError) {
        setError(signUpError.message)
        return
      }

      if (data.session) {
        navigate('/chats', { replace: true })
        return
      }

      setMessage(
        'Account created. Check your email to confirm your address, then sign in.',
      )
    } catch (cause: unknown) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Unable to create your account. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthSplitLayout>
      <section aria-labelledby="signup-title">
        <div className="mb-7">
          <p className="text-xs font-semibold tracking-wider text-[#2563EB] uppercase">
            Document Copilot
          </p>
          <h1
            id="signup-title"
            className="mt-2 text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl"
          >
            Create your account
          </h1>
          <p className="mt-2 text-sm text-[#64748B]">
            Sign up with your work email to start using Document Copilot.
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label
              htmlFor="signup-email"
              className="mb-1.5 block text-sm font-medium text-[#111827]"
            >
              Work email
            </label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              autoFocus
              required
              placeholder="name@company.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="block h-11 w-full rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 text-sm text-[#111827] placeholder:text-[#94A3B8] transition-colors focus:border-[#2563EB] focus:ring-3 focus:ring-[#2563EB]/15 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="signup-password"
              className="mb-1.5 block text-sm font-medium text-[#111827]"
            >
              Create password
            </label>
            <div className="relative">
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                minLength={6}
                required
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="block h-11 w-full rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] pr-11 pl-3.5 text-sm text-[#111827] placeholder:text-[#94A3B8] transition-colors focus:border-[#2563EB] focus:ring-3 focus:ring-[#2563EB]/15 focus:outline-none"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-[#64748B] transition-colors hover:text-[#111827]"
              >
                <ChatIcon name={showPassword ? 'eye-off' : 'eye'} size={17} />
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              className="mb-1.5 block text-sm font-medium text-[#111827]"
            >
              Confirm password
            </label>
            <div className="relative">
              <input
                id="confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                minLength={6}
                required
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="block h-11 w-full rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] pr-11 pl-3.5 text-sm text-[#111827] placeholder:text-[#94A3B8] transition-colors focus:border-[#2563EB] focus:ring-3 focus:ring-[#2563EB]/15 focus:outline-none"
              />
              <button
                type="button"
                aria-label={
                  showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                }
                onClick={() => setShowConfirmPassword((visible) => !visible)}
                className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-[#64748B] transition-colors hover:text-[#111827]"
              >
                <ChatIcon name={showConfirmPassword ? 'eye-off' : 'eye'} size={17} />
              </button>
            </div>
          </div>

          {error && (
            <div
              className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs leading-relaxed text-red-700"
              role="alert"
            >
              <ChatIcon name="alert-circle" size={15} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {message && (
            <div
              className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs leading-relaxed text-emerald-800"
              role="status"
            >
              <ChatIcon name="check" size={15} className="mt-0.5 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#2563EB] px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8] disabled:cursor-wait disabled:opacity-65"
          >
            {isSubmitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#64748B]">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#2563EB] transition-colors hover:text-[#1D4ED8]"
          >
            Sign in
          </Link>
        </p>
      </section>
    </AuthSplitLayout>
  )
}
