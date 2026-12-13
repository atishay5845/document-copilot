import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport, type UIMessage } from 'ai'

import type { ChatMessageRecord } from '../../lib/api'
import { api } from '../../lib/api'
import { extractMessageCitations, type SourceCitation } from '../../lib/citations'
import { env } from '../../lib/env'
import { authenticatedFetch } from '../../lib/http'
import { ChatComposer } from './ChatComposer'
import { ChatIcon } from './ChatIcon'
import { MarkdownContent } from './MarkdownContent'

interface ChatConversationProps {
  threadId: string
  draft?: string
  onFinish: () => void
  onCitationsChange?: (citations: SourceCitation[]) => void
  onSelectCitation?: (citation: SourceCitation) => void
  selectedCitationId?: string | null
}

function asUiMessage(record: ChatMessageRecord): UIMessage | null {
  if (record.role !== 'user' && record.role !== 'assistant') {
    return null
  }

  const savedMessage = record.message
  if (
    savedMessage &&
    savedMessage.id &&
    savedMessage.role === record.role &&
    Array.isArray(savedMessage.parts)
  ) {
    return savedMessage
  }

  return {
    id: record.id,
    role: record.role,
    parts: [{ type: 'text', text: record.content }],
  }
}

function messageText(message: UIMessage): string {
  return message.parts
    .map((part) => (part.type === 'text' ? part.text : ''))
    .join('')
}

export function ChatConversation({
  threadId,
  draft,
  onFinish,
  onCitationsChange,
  onSelectCitation,
  selectedCitationId,
}: ChatConversationProps) {
  const [initialMessages, setInitialMessages] = useState<UIMessage[] | null>(null)
  const [loadError, setLoadError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  const loadMessages = useCallback(async () => {
    try {
      const records = await api.getChatMessages(threadId)
      setInitialMessages(
        records
          .map(asUiMessage)
          .filter((message): message is UIMessage => message !== null),
      )
    } catch (error: unknown) {
      setLoadError(
        error instanceof Error ? error.message : 'Could not load this conversation.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [threadId])

  useEffect(() => {
    let active = true

    void api
      .getChatMessages(threadId)
      .then((records) => {
        if (active) {
          setInitialMessages(
            records
              .map(asUiMessage)
              .filter((message): message is UIMessage => message !== null),
          )
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(
            error instanceof Error
              ? error.message
              : 'Could not load this conversation.',
          )
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [threadId])

  function retryLoading() {
    setIsLoading(true)
    setLoadError('')
    void loadMessages()
  }

  if (isLoading) {
    return (
      <div
        aria-label="Loading conversation"
        className="mx-auto grid w-full max-w-[780px] gap-5 px-4 py-12 sm:px-6"
      >
        <div className="skeleton-line h-14 w-3/5 justify-self-end rounded-xl" />
        <div className="skeleton-line h-24 w-4/5 rounded-xl" />
        <div className="skeleton-line h-16 w-2/3 rounded-xl" />
      </div>
    )
  }

  if (loadError || initialMessages === null) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
        <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-600">
          <ChatIcon name="alert-circle" size={18} />
        </div>
        <h2 className="text-lg font-semibold text-[#111827]">
          We couldn’t open this conversation
        </h2>
        <p className="mt-1.5 max-w-sm text-sm text-[#64748B]">
          {loadError || 'Please try loading the conversation again.'}
        </p>
        <button
          className="mt-5 inline-flex h-9 items-center rounded-lg border border-[#E5E7EB] bg-white px-4 text-xs font-semibold text-[#111827] transition-colors hover:bg-[#F8FAFC]"
          onClick={retryLoading}
          type="button"
        >
          Try again
        </button>
      </div>
    )
  }

  return (
    <LiveConversation
      draft={draft}
      initialMessages={initialMessages}
      key={threadId}
      onCitationsChange={onCitationsChange}
      onFinish={onFinish}
      onSelectCitation={onSelectCitation}
      selectedCitationId={selectedCitationId}
      threadId={threadId}
    />
  )
}

interface LiveConversationProps extends ChatConversationProps {
  initialMessages: UIMessage[]
}

function LiveConversation({
  threadId,
  draft,
  initialMessages,
  onFinish,
  onCitationsChange,
  onSelectCitation,
  selectedCitationId,
}: LiveConversationProps) {
  const messageEndRef = useRef<HTMLDivElement>(null)
  const draftSent = useRef(false)
  const transport = useMemo(
    () =>
      new DefaultChatTransport<UIMessage>({
        api: `${env.apiBaseUrl}/chat/stream`,
        body: { threadId },
        fetch: authenticatedFetch,
      }),
    [threadId],
  )
  const {
    clearError,
    error,
    messages,
    sendMessage,
    status,
    stop,
  } = useChat<UIMessage>({
    id: threadId,
    messages: initialMessages,
    onFinish,
    transport,
  })
  const isBusy = status === 'submitted' || status === 'streaming'

  const allCitations = useMemo(() => {
    const collected: SourceCitation[] = []
    for (const message of messages) {
      if (message.role === 'assistant') {
        collected.push(...extractMessageCitations(message))
      }
    }
    return collected.map((citation, idx) => ({
      ...citation,
      index: idx + 1,
    }))
  }, [messages])

  useEffect(() => {
    onCitationsChange?.(allCitations)
  }, [allCitations, onCitationsChange])

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({
      behavior: isBusy ? 'auto' : 'smooth',
      block: 'end',
    })
  }, [isBusy, messages])

  useEffect(() => {
    if (!draft || draftSent.current) {
      return
    }

    const timer = window.setTimeout(() => {
      draftSent.current = true
      void sendMessage({ text: draft })
    }, 0)

    return () => window.clearTimeout(timer)
  }, [draft, sendMessage])

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[#FFFFFF]">
      <div
        aria-live="polite"
        className="thin-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain"
        role="log"
      >
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-24 text-center">
            <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#DBEAFE] bg-[#EFF6FF] text-[#2563EB]">
              <ChatIcon name="sparkles" size={20} />
            </div>
            <h2 className="text-lg font-semibold text-[#111827]">
              Your research starts here
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-[#64748B]">
              Ask a question about the filings you want to explore.
            </p>
          </div>
        ) : (
          <div className="mx-auto flex w-full max-w-[780px] flex-col gap-7 px-4 py-8 sm:px-6">
            {messages.map((message) => {
              const content = messageText(message)
              const isUser = message.role === 'user'
              const messageCitations = isUser
                ? []
                : extractMessageCitations(message)

              return (
                <article
                  className={`flex items-start gap-3 ${
                    isUser ? 'justify-end' : 'justify-start'
                  }`}
                  key={message.id}
                >
                  {isUser ? (
                    <>
                      <div className="max-w-[82%] rounded-2xl rounded-br-xs border border-[#DBEAFE] bg-[#EFF6FF] px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap text-[#111827] sm:max-w-[75%]">
                        {content}
                      </div>
                      <span
                        aria-hidden="true"
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F8FAFC] text-[11px] font-semibold text-[#111827]"
                      >
                        A
                      </span>
                    </>
                  ) : (
                    <>
                      <span
                        aria-hidden="true"
                        className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white"
                      >
                        <ChatIcon name="sparkles" size={14} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="mb-1.5 flex items-center gap-2">
                          <span className="text-xs font-semibold text-[#111827]">
                            Document Copilot
                          </span>
                          <span className="rounded border border-[#E5E7EB] bg-[#F8FAFC] px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-[#64748B] uppercase">
                            Preview
                          </span>
                        </div>

                        {content ? (
                          <MarkdownContent
                            content={content}
                            citations={messageCitations}
                            onSelectCitation={onSelectCitation}
                          />
                        ) : isBusy ? (
                          <span className="inline-flex h-6 items-center gap-1">
                            <i className="typing-dot h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
                            <i className="typing-dot h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
                            <i className="typing-dot h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
                          </span>
                        ) : null}

                        {messageCitations.length > 0 && (
                          <div className="mt-3.5 border-t border-[#E5E7EB] pt-3">
                            <p className="mb-2 text-[10px] font-semibold tracking-wider text-[#64748B] uppercase">
                              Sources ({messageCitations.length})
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {messageCitations.map((citation) => {
                                const isSelected = selectedCitationId === citation.id
                                return (
                                  <button
                                    key={citation.id}
                                    type="button"
                                    onClick={() => onSelectCitation?.(citation)}
                                    className={`inline-flex max-w-full items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors ${
                                      isSelected
                                        ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]'
                                        : 'border-[#E5E7EB] bg-[#F8FAFC] text-[#111827] hover:border-[#2563EB] hover:bg-[#EFF6FF]/50'
                                    }`}
                                  >
                                    <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-semibold text-white">
                                      {citation.index}
                                    </span>
                                    <span className="truncate font-medium">
                                      {citation.title}
                                    </span>
                                    {citation.page !== undefined && (
                                      <span className="shrink-0 text-[11px] text-[#64748B]">
                                        p. {citation.page}
                                      </span>
                                    )}
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </article>
              )
            })}

            {isBusy &&
              !messages.some(
                (message) => message.role === 'assistant' && messageText(message),
              ) && (
                <div
                  className="ml-10 flex items-center gap-2 text-xs text-[#64748B]"
                  role="status"
                >
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#2563EB]" />
                  <span>Generating response…</span>
                </div>
              )}
          </div>
        )}
        <div ref={messageEndRef} />
      </div>

      <div className="mx-auto w-full max-w-[780px] shrink-0 px-4 pt-2 pb-4 sm:px-6 sm:pb-5">
        {error && (
          <div
            className="mb-2.5 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
            role="alert"
          >
            <span>{error.message}</span>
            <button
              onClick={clearError}
              type="button"
              className="shrink-0 font-semibold underline underline-offset-2 hover:text-red-900"
            >
              Dismiss
            </button>
          </div>
        )}
        <ChatComposer
          isBusy={isBusy}
          onStop={stop}
          onSubmit={(text) => {
            clearError()
            void sendMessage({ text })
          }}
        />
      </div>
    </div>
  )
}
