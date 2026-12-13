import { useMemo, useState } from 'react'

import type { ChatThread } from '../../lib/api'
import { ChatIcon } from './ChatIcon'

interface ChatSidebarProps {
  threads: ChatThread[]
  activeThreadId?: string
  email: string
  isLoading: boolean
  error: string
  isOpen: boolean
  onNewChat: () => void
  onSelectThread: (threadId: string) => void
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
  onNewChat,
  onSelectThread,
  onRetry,
  onClose,
  onSignOut,
}: ChatSidebarProps) {
  const [query, setQuery] = useState('')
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
      <button
        aria-label="Close navigation"
        className={`sidebar-scrim ${isOpen ? 'is-visible' : ''}`}
        onClick={onClose}
        tabIndex={isOpen ? 0 : -1}
        type="button"
      />
      <aside className={`chat-sidebar ${isOpen ? 'is-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-lockup">
            <span aria-hidden="true" className="brand-mark">D</span>
            <span className="brand-name">Document<span>Copilot</span></span>
          </div>
          <span className="brand-workspace">ANALYST WORKSPACE</span>
        </div>

        <button className="new-chat-button" onClick={onNewChat} type="button">
          <ChatIcon name="plus" size={17} />
          <span>New conversation</span>
        </button>

        <div className="sidebar-search">
          <ChatIcon name="search" size={16} />
          <input
            aria-label="Search conversations"
            placeholder="Search conversations"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <span className="search-shortcut">/</span>
        </div>

        <div className="conversation-nav">
          <p className="sidebar-section-label">YOUR WORKSPACE</p>
          <button
            className={`sidebar-nav-item ${!activeThreadId ? 'is-active' : ''}`}
            onClick={onNewChat}
            type="button"
          >
            <ChatIcon name="message" size={16} />
            <span>All conversations</span>
            <span className="thread-count">{threads.length}</span>
          </button>
        </div>

        <div className="sidebar-history">
          <div className="sidebar-history-heading">
            <p className="sidebar-section-label">RECENT</p>
            <button
              aria-label="Start a new conversation"
              className="icon-button sidebar-add"
              onClick={onNewChat}
              type="button"
            >
              <ChatIcon name="plus" size={16} />
            </button>
          </div>

          {isLoading ? (
            <div aria-label="Loading conversations" className="thread-skeletons">
              <span />
              <span />
              <span />
              <span />
            </div>
          ) : error ? (
            <div className="sidebar-message" role="alert">
              <p>{error}</p>
              <button onClick={onRetry} type="button">Try again</button>
            </div>
          ) : groups.length ? (
            groups.map((group) => (
              <section className="thread-group" key={group.label}>
                <h2>{group.label}</h2>
                {group.threads.map((thread) => (
                  <button
                    aria-current={activeThreadId === thread.id ? 'page' : undefined}
                    className={`thread-link ${activeThreadId === thread.id ? 'is-active' : ''}`}
                    key={thread.id}
                    onClick={() => onSelectThread(thread.id)}
                    type="button"
                  >
                    <span className="thread-link-icon">
                      <ChatIcon name="message" size={15} />
                    </span>
                    <span className="thread-link-title">
                      {thread.title || 'New conversation'}
                    </span>
                    {activeThreadId === thread.id && (
                      <span aria-hidden="true" className="thread-active-dot" />
                    )}
                  </button>
                ))}
              </section>
            ))
          ) : (
            <p className="sidebar-empty">
              {query ? 'No matching conversations.' : 'Your conversations will appear here.'}
            </p>
          )}
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-plan">
            <span aria-hidden="true" className="plan-status-dot" />
            <span>SEC filing library</span>
            <span className="plan-status-label">READY</span>
          </div>
          <div className="sidebar-profile">
            <span aria-hidden="true" className="profile-avatar">{initials(email)}</span>
            <span className="profile-details">
              <span className="profile-name">Analyst account</span>
              <span className="profile-email">{email}</span>
            </span>
            <button
              aria-label="Sign out"
              className="icon-button sign-out-button"
              onClick={onSignOut}
              type="button"
            >
              <ChatIcon name="sign-out" size={17} />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
