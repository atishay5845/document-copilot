import type { PropsWithChildren } from 'react'
import { Link } from 'react-router-dom'

import { ChatIcon } from '../chat/ChatIcon'
import { BrandLogo } from '../ui/BrandLogo'

export function AuthSplitLayout({ children }: PropsWithChildren) {
  return (
    <div className="grid min-h-screen bg-[#FFFFFF] lg:grid-cols-2">
      {/* Left Brand / Architectural Panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#0A1120] p-10 text-white lg:flex xl:p-14">
        {/* Subtle architectural geometric grid */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]"
        >
          <defs>
            <pattern
              id="auth-grid"
              width="48"
              height="48"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 48 0 L 0 0 0 48"
                fill="none"
                stroke="#93C5FD"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#auth-grid)" />
        </svg>

        {/* Subtle radial blue accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#2563EB]/20 blur-3xl"
        />

        <div className="relative z-10">
          <Link to="/" className="inline-flex focus:outline-none">
            <BrandLogo variant="dark" />
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-[#93C5FD]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
            <span>Financial Document Copilot</span>
          </div>

          <h2 className="text-3xl font-semibold tracking-tight text-white xl:text-4xl xl:leading-[1.15]">
            Smarter Research. Deeper Insights.
          </h2>

          <p className="text-sm leading-relaxed text-[#94A3B8] xl:text-base">
            Analyze dense filings, compare financial performance across periods,
            and verify every insight against its primary source passage.
          </p>

          <div className="grid gap-3 pt-2 text-xs text-[#CBD5E1]">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#2563EB]/25 text-[#60A5FA]">
                <ChatIcon name="check" size={12} />
              </span>
              <span>Inline citation markers linked to source documents</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#2563EB]/25 text-[#60A5FA]">
                <ChatIcon name="check" size={12} />
              </span>
              <span>Persistent research threads organized by date</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#2563EB]/25 text-[#60A5FA]">
                <ChatIcon name="check" size={12} />
              </span>
              <span>Protected workspace powered by Supabase Auth</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-[#64748B]">
          <span>Document Copilot</span>
          <span>SEC Filing Research Workspace</span>
        </div>
      </aside>

      {/* Right Form Panel */}
      <main className="flex flex-col justify-between px-4 py-8 sm:px-8 lg:px-12 xl:px-16">
        <div className="flex items-center justify-between">
          <Link to="/" className="lg:hidden">
            <BrandLogo size="sm" />
          </Link>
          <Link
            to="/"
            className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] transition-colors hover:text-[#111827]"
          >
            <span>Back to home</span>
          </Link>
        </div>

        <div className="mx-auto my-auto w-full max-w-[400px] py-10">{children}</div>

        <div className="text-center text-xs text-[#64748B]">
          Protected by Supabase Authentication
        </div>
      </main>
    </div>
  )
}
