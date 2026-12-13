import { useState } from 'react'
import { Link } from 'react-router-dom'

import { useAuth } from '../auth/useAuth'
import { ChatIcon } from '../components/chat/ChatIcon'
import { BrandLogo } from '../components/ui/BrandLogo'

const features = [
  {
    icon: 'file-text' as const,
    title: 'Inline Citations & Source Tracing',
    description:
      'Click any inline citation marker to inspect the underlying filing metadata, page number, and exact retrieved passage.',
  },
  {
    icon: 'message' as const,
    title: 'Persistent Research Threads',
    description:
      'Keep company deep-dives, segment comparisons, and earnings reviews organized across saved conversation threads.',
  },
  {
    icon: 'sparkles' as const,
    title: 'Streaming Research Canvas',
    description:
      'Receive structured answers with markdown tables and key metrics in real time, with full stop-generation control.',
  },
  {
    icon: 'shield' as const,
    title: 'Authenticated Workspace Security',
    description:
      'Protected by Supabase authentication and user-scoped Postgres storage so your research threads stay private.',
  },
]

const trustPoints = [
  {
    title: 'Hybrid Semantic & Full-Text Search',
    detail:
      'Combines pgvector embeddings with Postgres full-text indexing to surface relevant sections across dense filings.',
  },
  {
    title: 'Side-by-Side Passage Inspection',
    detail:
      'Review retrieved excerpts and open original filing links directly inside the workspace without losing your place.',
  },
  {
    title: 'Built for Analyst Workflows',
    detail:
      'Clean typography, distraction-free reading width, and fast keyboard-first navigation across all devices.',
  },
]

export function Home() {
  const { session } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const startHref = session ? '/chats' : '/signup'

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#111827]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#E5E7EB] bg-[#FFFFFF]/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="focus:outline-none">
            <BrandLogo />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
            <a
              href="#home"
              className="text-sm font-medium text-[#64748B] transition-colors hover:text-[#111827]"
            >
              Home
            </a>
            <a
              href="#features"
              className="text-sm font-medium text-[#64748B] transition-colors hover:text-[#111827]"
            >
              Features
            </a>
            <a
              href="#about"
              className="text-sm font-medium text-[#64748B] transition-colors hover:text-[#111827]"
            >
              About
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {session ? (
              <Link
                to="/chats"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8]"
              >
                <span>Open Workspace</span>
                <ChatIcon name="arrow-right" size={15} />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex h-9 items-center rounded-lg px-3.5 text-sm font-medium text-[#111827] transition-colors hover:bg-[#F8FAFC]"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex h-9 items-center rounded-lg bg-[#2563EB] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8]"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#111827] md:hidden"
          >
            <ChatIcon name={mobileMenuOpen ? 'close' : 'menu'} size={18} />
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-[#E5E7EB] bg-[#FFFFFF] px-4 py-4 md:hidden">
            <nav className="flex flex-col gap-3">
              <a
                href="#home"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-2 py-1.5 text-sm font-medium text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#111827]"
              >
                Home
              </a>
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-2 py-1.5 text-sm font-medium text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#111827]"
              >
                Features
              </a>
              <a
                href="#about"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-2 py-1.5 text-sm font-medium text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#111827]"
              >
                About
              </a>
              <div className="mt-2 flex flex-col gap-2 border-t border-[#E5E7EB] pt-3">
                {session ? (
                  <Link
                    to="/chats"
                    className="inline-flex h-10 items-center justify-center rounded-lg bg-[#2563EB] px-4 text-sm font-medium text-white"
                  >
                    Open Workspace
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="inline-flex h-10 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white px-4 text-sm font-medium text-[#111827]"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/signup"
                      className="inline-flex h-10 items-center justify-center rounded-lg bg-[#2563EB] px-4 text-sm font-medium text-white"
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <main>
        <section id="home" className="border-b border-[#E5E7EB] bg-[#FFFFFF] pt-14 pb-16 sm:pt-20 sm:pb-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-3 py-1 text-xs font-medium text-[#1D4ED8]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
                <span>AI-Powered Financial Document Intelligence</span>
              </div>

              <h1 className="text-3xl font-semibold tracking-tight text-[#111827] sm:text-5xl sm:leading-[1.12]">
                Your AI Research Assistant for Financial Documents
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#64748B] sm:text-lg">
                Analyze company filings, surface key financial metrics, and verify
                every answer with trusted inline citations and direct passage
                previews.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to={startHref}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#2563EB] px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8]"
                >
                  <span>Start Research</span>
                  <ChatIcon name="arrow-right" size={16} />
                </Link>
                <a
                  href="#features"
                  className="inline-flex h-11 items-center rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-5 text-sm font-semibold text-[#111827] transition-colors hover:bg-[#F8FAFC]"
                >
                  Learn More
                </a>
              </div>
            </div>

            {/* Product Interface Preview */}
            <div className="mt-12 sm:mt-16">
              <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] shadow-[0_12px_36px_rgba(17,24,39,0.06)]">
                {/* Mock Window Chrome */}
                <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#F8FAFC] px-4 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
                  </div>
                  <div className="rounded-md border border-[#E5E7EB] bg-white px-3 py-0.5 text-[11px] font-medium text-[#64748B]">
                    Document Copilot · Research Workspace
                  </div>
                  <div className="w-10" />
                </div>

                {/* Preview Workspace Layout */}
                <div className="grid grid-cols-1 divide-y divide-[#E5E7EB] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
                  {/* Left Threads Column */}
                  <div className="hidden bg-[#F8FAFC] p-4 lg:col-span-3 lg:block">
                    <div className="mb-4 flex items-center justify-between">
                      <BrandLogo size="sm" />
                    </div>
                    <div className="mb-4 flex h-8 items-center gap-2 rounded-lg bg-[#2563EB] px-3 text-xs font-medium text-white">
                      <ChatIcon name="plus" size={14} />
                      <span>New conversation</span>
                    </div>
                    <p className="mb-2 px-1 text-[10px] font-semibold tracking-wider text-[#64748B] uppercase">
                      Recent threads
                    </p>
                    <div className="space-y-1 text-xs">
                      <div className="rounded-md bg-[#EFF6FF] px-2.5 py-2 font-medium text-[#1D4ED8]">
                        Annual filing margin drivers
                      </div>
                      <div className="rounded-md px-2.5 py-2 text-[#64748B]">
                        Year-over-year cash flow review
                      </div>
                      <div className="rounded-md px-2.5 py-2 text-[#64748B]">
                        Segment revenue comparison
                      </div>
                    </div>
                  </div>

                  {/* Center Chat Area */}
                  <div className="bg-[#FFFFFF] p-5 sm:p-6 lg:col-span-5">
                    <div className="space-y-5">
                      <div className="flex justify-end">
                        <div className="max-w-[85%] rounded-xl rounded-br-xs border border-[#DBEAFE] bg-[#EFF6FF] px-3.5 py-2.5 text-xs leading-relaxed font-medium text-[#111827]">
                          What drove operating cash flow changes in the latest annual
                          filing, and which segments contributed most?
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#2563EB] text-white">
                            <ChatIcon name="sparkles" size={13} />
                          </span>
                          <span className="text-xs font-semibold text-[#111827]">
                            Document Copilot
                          </span>
                        </div>
                        <div className="space-y-2.5 text-xs leading-relaxed text-[#334155]">
                          <p>
                            Operating cash flow strengthened primarily due to higher
                            net income and improved working capital discipline across
                            core operating segments{' '}
                            <span className="inline-flex h-4.5 items-center rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-1.5 text-[10px] font-semibold text-[#2563EB]">
                              1
                            </span>
                            .
                          </p>
                          <div className="overflow-hidden rounded-lg border border-[#E5E7EB]">
                            <table className="w-full text-left text-[11px]">
                              <thead className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-[#111827]">
                                <tr>
                                  <th className="px-2.5 py-1.5 font-semibold">Metric</th>
                                  <th className="px-2.5 py-1.5 font-semibold">Trend</th>
                                  <th className="px-2.5 py-1.5 font-semibold">Source</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#E5E7EB]">
                                <tr>
                                  <td className="px-2.5 py-1.5 font-medium text-[#111827]">
                                    Operating Cash Flow
                                  </td>
                                  <td className="px-2.5 py-1.5 text-[#1D4ED8]">
                                    Working capital inflow
                                  </td>
                                  <td className="px-2.5 py-1.5 text-[#64748B]">[1]</td>
                                </tr>
                                <tr>
                                  <td className="px-2.5 py-1.5 font-medium text-[#111827]">
                                    Capital Expenditures
                                  </td>
                                  <td className="px-2.5 py-1.5 text-[#64748B]">
                                    Infrastructure investment
                                  </td>
                                  <td className="px-2.5 py-1.5 text-[#64748B]">[2]</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Source Preview Panel */}
                  <div className="bg-[#F8FAFC] p-5 lg:col-span-4">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#111827]">
                        Source Reference
                      </span>
                      <span className="rounded border border-[#DBEAFE] bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-semibold text-[#2563EB]">
                        Citation [1]
                      </span>
                    </div>

                    <div className="rounded-lg border border-[#E5E7EB] bg-white p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-[#111827]">
                            Form 10-K · Consolidated Statements
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#64748B]">
                            Item 7 · Management’s Discussion & Analysis
                          </p>
                        </div>
                        <span className="shrink-0 rounded bg-[#F8FAFC] px-1.5 py-0.5 text-[10px] font-medium text-[#64748B] ring-1 ring-[#E5E7EB]">
                          Page 42
                        </span>
                      </div>

                      <div className="mt-3 rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-2.5 text-[11px] leading-relaxed text-[#475569]">
                        “Cash generated by operating activities reflected net earnings
                        expansion alongside favorable timing in accounts receivable
                        and accrued liabilities...”
                      </div>

                      <div className="mt-3 flex items-center justify-between text-[11px] font-medium text-[#2563EB]">
                        <span className="inline-flex items-center gap-1">
                          <ChatIcon name="external-link" size={12} />
                          <span>Open original filing</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="bg-[#FFFFFF] py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-[#2563EB] uppercase">
                Capabilities
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl">
                Designed for high-trust financial research
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#64748B] sm:text-base">
                Every workflow is structured to keep primary documents front and
                center, from thread organization to source passage inspection.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] p-6 transition-colors hover:border-[#CBD5E1]"
                >
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DBEAFE] bg-[#EFF6FF] text-[#2563EB]">
                    <ChatIcon name={feature.icon} size={19} />
                  </div>
                  <h3 className="text-sm font-semibold text-[#111827]">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Trust & Research Capability Section */}
        <section id="about" className="border-y border-[#E5E7EB] bg-[#F8FAFC] py-16 sm:py-24">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-wider text-[#2563EB] uppercase">
                Research Architecture
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#111827] sm:text-3xl">
                Answers you can audit back to the filing
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#64748B] sm:text-base">
                Document Copilot is engineered to ground financial Q&A in retrieved
                document chunks stored in Postgres, pairing clear formatting with
                transparent source provenance.
              </p>
              <div className="mt-6">
                <Link
                  to={startHref}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111827] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1E293B]"
                >
                  <span>Start Research</span>
                  <ChatIcon name="arrow-right" size={15} />
                </Link>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-7">
              {trustPoints.map((point) => (
                <div
                  key={point.title}
                  className="flex items-start gap-4 rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] p-5"
                >
                  <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2563EB]">
                    <ChatIcon name="check" size={14} />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[#111827]">
                      {point.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#64748B]">
                      {point.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#FFFFFF] py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <BrandLogo size="sm" />
            <p className="mt-2 text-xs text-[#64748B]">
              Research financial documents with AI and verifiable citations.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#64748B]">
            <a href="#home" className="hover:text-[#111827]">
              Home
            </a>
            <a href="#features" className="hover:text-[#111827]">
              Features
            </a>
            <a href="#about" className="hover:text-[#111827]">
              About
            </a>
            <Link to="/login" className="hover:text-[#111827]">
              Sign In
            </Link>
            <Link to="/signup" className="text-[#2563EB] hover:text-[#1D4ED8]">
              Get Started
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
