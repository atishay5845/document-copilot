import { useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'

import { useAuth } from '../auth/useAuth'
import { ChatConversation } from '../components/chat/ChatConversation'
import { ChatIcon } from '../components/chat/ChatIcon'
import { ChatSidebar } from '../components/chat/ChatSidebar'
import { ChatWelcome } from '../components/chat/ChatWelcome'
import { SourceDrawer } from '../components/chat/SourceDrawer'
import { api, type ChatThread } from '../lib/api'
import type { SourceCitation } from '../lib/citations'
import { supabase } from '../lib/supabase'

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
  return error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.'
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
  const [deletingThreadId, setDeletingThreadId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sourcesOpen, setSourcesOpen] = useState(false)
  const [citationsState, setCitationsState] = useState<{
    threadId: string | undefined
    items: SourceCitation[]
  }>({ threadId: undefined, items: [] })
  const [selectedCitation, setSelectedCitation] = useState<{
    threadId: string | undefined
    id: string | null
  }>({ threadId: undefined, id: null })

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

  async function handleDeleteThread(id: string) {
    setDeletingThreadId(id)
    setDeleteError('')
    try {
      const { error } = await supabase
        .from('chat_threads')
        .delete()
        .eq('id', id)

      if (error) {
        setDeleteError(error.message)
        return
      }

      setThreads((current) => current.filter((thread) => thread.id !== id))
      if (threadId === id) {
        navigate('/chats', { replace: true })
      }
    } catch (error: unknown) {
      setDeleteError(errorMessage(error))
    } finally {
      setDeletingThreadId(null)
    }
  }

  const activeCitations =
    citationsState.threadId === threadId ? citationsState.items : []
  const activeCitationId =
    selectedCitation.threadId === threadId ? selectedCitation.id : null

  const handleCitationsChange = useCallback(
    (items: SourceCitation[]) => {
      setCitationsState({ threadId, items })
    },
    [threadId],
  )

  function handleSelectCitation(citation: SourceCitation) {
    setSelectedCitation({ threadId, id: citation.id })
    setSourcesOpen(true)
  }

  const activeThread = threads.find((thread) => thread.id === threadId)

  return (
    <div className="flex h-dvh min-h-[540px] w-full overflow-hidden bg-[#FFFFFF] text-[#111827]">
      <ChatSidebar
        activeThreadId={threadId}
        deleteError={deleteError}
        deletingThreadId={deletingThreadId}
        email={session?.user.email || 'Signed in'}
        error={threadsError}
        isLoading={threadsLoading}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onDeleteThread={(id) => void handleDeleteThread(id)}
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

      <main className="flex min-w-0 flex-1 flex-col bg-[#FFFFFF]">
        {/* Topbar */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#E5E7EB] bg-[#FFFFFF] px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              aria-label="Open navigation"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#111827] hover:bg-[#F8FAFC] md:hidden"
              onClick={() => setSidebarOpen(true)}
              type="button"
            >
              <ChatIcon name="menu" size={17} />
            </button>

            <div className="flex min-w-0 items-center gap-2 text-xs">
              <span className="hidden font-medium text-[#64748B] sm:inline">
                Research desk
              </span>
              <span aria-hidden="true" className="hidden text-[#CBD5E1] sm:inline">
                /
              </span>
              <h1 className="truncate text-sm font-semibold text-[#111827]">
                {activeThread?.title ||
                  (threadId ? 'Conversation' : 'New conversation')}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-medium text-[#64748B] sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              <span>Preview mode</span>
            </div>

            {threadId && (
              <button
                type="button"
                aria-expanded={sourcesOpen}
                onClick={() => setSourcesOpen((open) => !open)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                  sourcesOpen
                    ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]'
                    : 'border-[#E5E7EB] bg-[#FFFFFF] text-[#111827] hover:bg-[#F8FAFC]'
                }`}
              >
                <ChatIcon name="panel-right" size={14} />
                <span>Sources</span>
                {activeCitations.length > 0 && (
                  <span className="rounded-full bg-[#2563EB] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    {activeCitations.length}
                  </span>
                )}
              </button>
            )}
          </div>
        </header>

        {/* Workspace Body + Optional Sources Drawer */}
        <div className="flex min-h-0 flex-1 overflow-hidden">
          <div className="flex min-w-0 flex-1 flex-col">
            {threadId ? (
              <ChatConversation
                draft={getDraft(state)}
                key={threadId}
                onCitationsChange={handleCitationsChange}
                onFinish={() => void refreshThreads()}
                onSelectCitation={handleSelectCitation}
                selectedCitationId={activeCitationId}
                threadId={threadId}
              />
            ) : (
              <ChatWelcome
                error={createError}
                isCreating={isCreatingThread}
                onStart={(prompt) => void startConversation(prompt)}
              />
            )}
          </div>

          {threadId && (
            <SourceDrawer
              citations={activeCitations}
              isOpen={sourcesOpen}
              onClose={() => setSourcesOpen(false)}
              onSelectCitation={(id) => setSelectedCitation({ threadId, id })}
              selectedCitationId={activeCitationId}
            />
          )}
        </div>
      </main>
    </div>
  )
}
