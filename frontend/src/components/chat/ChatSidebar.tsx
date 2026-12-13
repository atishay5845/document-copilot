import { useEffect, useMemo, useRef, useState } from 'react'

import type { ChatThread } from '../../lib/api'
import { BrandLogo } from '../ui/BrandLogo'
import { ChatIcon } from './ChatIcon'

interface ChatSidebarProps {
  threads: ChatThread[]
  activeThreadId?: string
  email: string
  isLoading: boolean
  error: string
  isOpen: boolean
  deletingThreadId?: string | null
  deleteError?: string
  onNewChat: () => void
  onSelectThread: (threadId: string) => void
  onDeleteThread?: (threadId: string) => void
  onRetry: () => void
  onClose: () => void
  onSignOut: () => void
}

function dateGroup(value: string): string {
  const date = new Date(value)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const daysAgo = Math.floor((today.getTime() - day.getTime()) / 86_400_000)

  if (daysAgo <= 0) {
    return 'Today'
  }
  if (daysAgo < 7) {
    return 'Previous 7 days'
  }
  return 'Earlier'
}

function initials(email: string): string {
  return email.trim().slice(0, 1).toUpperCase() || 'A'
}

export function ChatSidebar({
  threads,
  activeThreadId,
  email,
  isLoading,
  error,
  isOpen,
  deletingThreadId = null,
  deleteError = '',
  onNewChat,
  onSelectThread,
  onDeleteThread,
  onRetry,
  onClose,
  onSignOut,
}: ChatSidebarProps) {
  const [query, setQuery] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== '/') {
        return
      }
      const target = event.target as HTMLElement | null
      const tag = target?.tagName
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        target?.isContentEditable
      ) {
        return
      }
      event.preventDefault()
      searchInputRef.current?.focus()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const groups = useMemo(() => {
    const filtered = threads.filter((thread) =>
      (thread.title || 'New conversation')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    )
    const labels = ['Today', 'Previous 7 days', 'Earlier']

    return labels
      .map((label) => ({
        label,
        threads: filtered.filter(
          (thread) => dateGroup(thread.updated_at) === label,
        ),
      }))
      .filter((group) => group.threads.length > 0)
  }, [query, threads])

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      <button
        aria-label="Close navigation"
        className={`fixed inset-0 z-30 bg-[#111827]/40 transition-opacity md:hidden ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
        tabIndex={isOpen ? 0 : -1}
        type="button"
      />

      <aside
        aria-label="Workspace navigation"
        className={`fixed inset-y-0 left-0 z-40 flex w-[280px] max-w-[calc(100vw-48px)] flex-col border-r border-[#E5E7EB] bg-[#F8FAFC] transition-transform duration-200 md:static md:z-auto md:w-[272px] md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#E5E7EB] px-4">
          <BrandLogo size="sm" />
          <button
            type="button"
            aria-label="Close navigation"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-white hover:text-[#111827] md:hidden"
          >
            <ChatIcon name="close" size={17} />
          </button>
        </div>

        {/* New Chat + Search */}
        <div className="space-y-3 p-3.5 pb-2">
          <button
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-3 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8]"
            onClick={onNewChat}
            type="button"
          >
            <ChatIcon name="plus" size={16} />
            <span>New Chat</span>
          </button>

          <div className="flex h-9 items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-2.5 text-[#64748B] transition-colors focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#2563EB]/12">
            <ChatIcon name="search" size={14} className="shrink-0" />
            <input
              ref={searchInputRef}
              aria-label="Search conversations"
              placeholder="Search conversations"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  setQuery('')
                  event.currentTarget.blur()
                }
              }}
              className="w-full min-w-0 bg-transparent text-xs text-[#111827] placeholder:text-[#94A3B8] focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery('')}
                className="text-[#94A3B8] hover:text-[#111827]"
              >
                <ChatIcon name="close" size={13} />
              </button>
            ) : (
              <kbd className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border border-[#E5E7EB] bg-[#F8FAFC] text-[10px] font-medium text-[#64748B]">
                /
              </kbd>
            )}
          </div>
        </div>

        {/* All Conversations Nav */}
        <div className="px-3.5 py-1.5">
          <button
            className={`flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-xs font-medium transition-colors ${
              !activeThreadId
                ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                : 'text-[#64748B] hover:bg-white hover:text-[#111827]'
            }`}
            onClick={onNewChat}
            type="button"
          >
            <ChatIcon name="message" size={15} className="shrink-0" />
            <span>All conversations</span>
            <span
              className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                !activeThreadId
                  ? 'bg-[#DBEAFE] text-[#1D4ED8]'
                  : 'bg-[#E2E8F0]/70 text-[#64748B]'
              }`}
            >
              {threads.length}
            </span>
          </button>
        </div>

        {/* Conversation History */}
        <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto px-3.5 py-2">
          <div className="mb-1.5 flex items-center justify-between px-2">
            <p className="text-[10px] font-semibold tracking-wider text-[#64748B] uppercase">
              Recent
            </p>
            <button
              aria-label="Start a new conversation"
              className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[#64748B] transition-colors hover:bg-white hover:text-[#111827]"
              onClick={onNewChat}
              type="button"
            >
              <ChatIcon name="plus" size={14} />
            </button>
          </div>

          {deleteError && (
            <p
              role="alert"
              className="mx-1 mb-2 rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-[11px] text-red-700"
            >
              {deleteError}
            </p>
          )}

          {isLoading ? (
            <div aria-label="Loading conversations" className="space-y-2.5 px-2 py-2">
              <div className="skeleton-line h-3.5 w-full rounded" />
              <div className="skeleton-line h-3.5 w-4/5 rounded" />
              <div className="skeleton-line h-3.5 w-11/12 rounded" />
              <div className="skeleton-line h-3.5 w-3/5 rounded" />
            </div>
          ) : error ? (
            <div
              className="mx-1 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700"
              role="alert"
            >
              <p className="leading-relaxed">{error}</p>
              <button
                onClick={onRetry}
                type="button"
                className="mt-2 font-semibold text-red-800 underline underline-offset-2 hover:text-red-900"
              >
                Try again
              </button>
            </div>
          ) : groups.length ? (
            <div className="space-y-4">
              {groups.map((group) => (
                <section key={group.label}>
                  <h2 className="mb-1 px-2 text-[10px] font-semibold tracking-wider text-[#94A3B8] uppercase">
                    {group.label}
                  </h2>
                  <div className="space-y-0.5">
                    {group.threads.map((thread) => {
                      const isActive = activeThreadId === thread.id
                      const isConfirming = confirmDeleteId === thread.id
                      const isDeleting = deletingThreadId === thread.id

                      if (isConfirming && onDeleteThread) {
                        return (
                          <div
                            key={thread.id}
                            className="flex h-9 items-center justify-between gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 text-[11px]"
                          >
                            <span className="truncate font-medium text-red-800">
                              Delete thread?
                            </span>
                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => {
                                  setConfirmDeleteId(null)
                                  onDeleteThread(thread.id)
                                }}
                                className="rounded bg-red-600 px-2 py-0.5 font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                              >
                                {isDeleting ? '…' : 'Delete'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded border border-[#E5E7EB] bg-white px-2 py-0.5 font-medium text-[#111827] hover:bg-[#F8FAFC]"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )
                      }

                      return (
                        <div
                          key={thread.id}
                          className={`group relative flex h-9 items-center rounded-lg transition-colors ${
                            isActive
                              ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                              : 'text-[#475569] hover:bg-[#FFFFFF] hover:text-[#111827]'
                          }`}
                        >
                          <button
                            aria-current={isActive ? 'page' : undefined}
                            className="flex h-full min-w-0 flex-1 items-center gap-2 pr-2 pl-2.5 text-left"
                            onClick={() => onSelectThread(thread.id)}
                            type="button"
                          >
                            <ChatIcon
                              name="message"
                              size={14}
                              className={`shrink-0 ${
                                isActive ? 'text-[#2563EB]' : 'text-[#94A3B8]'
                              }`}
                            />
                            <span
                              className={`truncate text-xs ${
                                isActive ? 'font-semibold' : 'font-medium'
                              }`}
                            >
                              {thread.title || 'New conversation'}
                            </span>
                          </button>

                          {onDeleteThread && (
                            <button
                              type="button"
                              aria-label={`Delete ${thread.title || 'conversation'}`}
                              disabled={isDeleting}
                              onClick={(event) => {
                                event.stopPropagation()
                                setConfirmDeleteId(thread.id)
                              }}
                              className="mr-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#94A3B8] opacity-100 transition-opacity hover:bg-red-50 hover:text-red-600 md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100"
                            >
                              <ChatIcon name="trash" size={13} />
                            </button>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <p className="px-2 py-3 text-xs leading-relaxed text-[#64748B]">
              {query
                ? 'No matching conversations.'
                : 'Your conversations will appear here.'}
            </p>
          )}
        </div>

        {/* Bottom Status & User Profile */}
        <div className="shrink-0 border-t border-[#E5E7EB] bg-[#F8FAFC] p-3.5">
          <div className="mb-3 flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-2.5 py-2 text-[11px] text-[#64748B]">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#2563EB]" />
            <span className="font-medium text-[#111827]">SEC filing library</span>
            <span className="ml-auto rounded bg-[#EFF6FF] px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-[#2563EB] uppercase">
              Ready
            </span>
          </div>

          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-xs font-semibold text-white"
            >
              {initials(email)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#111827]">Analyst account</p>
              <p className="truncate text-[11px] text-[#64748B]">{email}</p>
            </div>
            <button
              aria-label="Sign out"
              title="Sign out"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-transparent text-[#64748B] transition-colors hover:border-[#E5E7EB] hover:bg-[#FFFFFF] hover:text-[#111827]"
              onClick={onSignOut}
              type="button"
            >
              <ChatIcon name="sign-out" size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
