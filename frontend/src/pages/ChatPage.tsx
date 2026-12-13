import { useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'

import { ChatConversation } from '../components/chat/ChatConversation'
import { ChatIcon } from '../components/chat/ChatIcon'
import { ChatSidebar } from '../components/chat/ChatSidebar'
import { ChatWelcome } from '../components/chat/ChatWelcome'
import { useAuth } from '../auth/useAuth'
import { api, type ChatThread } from '../lib/api'

function getDraft(state: unknown): string | undefined {
  if (
    typeof state === 'object' &&
    state !== null &&
    'draft' in state &&
    typeof state.draft === 'string'
  ) {
    return state.draft
  }
  return undefined
}

function titleFromPrompt(prompt: string): string {
  const title = prompt.trim().replace(/\s+/g, ' ')
  return title.length > 64 ? `${title.slice(0, 61).trimEnd()}...` : title
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

export function ChatPage() {
  const { threadId } = useParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const { session, signOut } = useAuth()
  const [threads, setThreads] = useState<ChatThread[]>([])
  const [threadsLoading, setThreadsLoading] = useState(true)
  const [threadsError, setThreadsError] = useState('')
  const [isCreatingThread, setIsCreatingThread] = useState(false)
  const [createError, setCreateError] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const refreshThreads = useCallback(async () => {
    try {
      setThreads(await api.listChatThreads())
      setThreadsError('')
    } catch (error: unknown) {
      setThreadsError(errorMessage(error))
    } finally {
      setThreadsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    void api
      .listChatThreads()
      .then((result) => {
        if (active) {
          setThreads(result)
          setThreadsError('')
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setThreadsError(errorMessage(error))
        }
      })
      .finally(() => {
        if (active) {
          setThreadsLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  async function startConversation(prompt: string) {
    setIsCreatingThread(true)
    setCreateError('')
    try {
      const thread = await api.createChatThread(titleFromPrompt(prompt))
      setThreads((current) => [
        thread,
        ...current.filter((item) => item.id !== thread.id),
      ])
      setSidebarOpen(false)
      navigate(`/chats/${thread.id}`, { state: { draft: prompt } })
    } catch (error: unknown) {
      setCreateError(errorMessage(error))
    } finally {
      setIsCreatingThread(false)
    }
  }

  const activeThread = threads.find((thread) => thread.id === threadId)

  return (
    <div className="chat-shell">
      <ChatSidebar
        activeThreadId={threadId}
        email={session?.user.email || 'Signed in'}
        error={threadsError}
        isLoading={threadsLoading}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNewChat={() => {
          setSidebarOpen(false)
          setCreateError('')
          navigate('/chats')
        }}
        onRetry={() => void refreshThreads()}
        onSelectThread={(id) => {
          setSidebarOpen(false)
          navigate(`/chats/${id}`)
        }}
        onSignOut={() => void signOut()}
        threads={threads}
      />

      <main className="chat-main">
        <header className="chat-topbar">
          <button
            aria-label="Open navigation"
            className="icon-button mobile-menu-button"
            onClick={() => setSidebarOpen(true)}
            type="button"
          >
            <ChatIcon name="menu" size={19} />
          </button>
          <div className="topbar-title">
            <span className="topbar-section">Research desk</span>
            <span aria-hidden="true" className="topbar-divider">/</span>
            <span className="topbar-current">
              {activeThread?.title || (threadId ? 'Conversation' : 'New conversation')}
            </span>
          </div>
          <div className="topbar-preview">
            <span className="preview-indicator" />
            <span>Prototype preview</span>
          </div>
        </header>

        {threadId ? (
          <ChatConversation
            draft={getDraft(state)}
            key={threadId}
            onFinish={() => void refreshThreads()}
            threadId={threadId}
          />
        ) : (
          <ChatWelcome
            error={createError}
            isCreating={isCreatingThread}
            onStart={(prompt) => void startConversation(prompt)}
          />
        )}
      </main>
    </div>
  )
}
