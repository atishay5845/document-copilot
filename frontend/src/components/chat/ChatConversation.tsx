import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport, type UIMessage } from 'ai'

import type { ChatMessageRecord } from '../../lib/api'
import { env } from '../../lib/env'
import { api } from '../../lib/api'
import { authenticatedFetch } from '../../lib/http'
import { ChatComposer } from './ChatComposer'
import { ChatIcon } from './ChatIcon'

interface ChatConversationProps {
  threadId: string
  draft?: string
  onFinish: () => void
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
      <div aria-label="Loading conversation" className="conversation-loading">
        <span />
        <span />
        <span />
      </div>
    )
  }

  if (loadError || initialMessages === null) {
    return (
      <div className="conversation-error">
        <div className="error-mark">!</div>
        <h2>We couldn’t open this conversation</h2>
        <p>{loadError || 'Please try loading the conversation again.'}</p>
        <button className="subtle-button" onClick={retryLoading} type="button">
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
      onFinish={onFinish}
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

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({
      behavior: isBusy ? 'auto' : 'smooth',
      block: 'end',
    })
  }, [isBusy, messages])

  useEffect(() => {
    if (!draft || draftSent.current || status !== 'ready') {
      return
    }

    draftSent.current = true
    void sendMessage({ text: draft })
  }, [draft, sendMessage, status])

  return (
    <div className="conversation-body">
      <div aria-live="polite" className="message-scroll" role="log">
        {messages.length === 0 ? (
          <div className="thread-empty">
            <div className="thread-empty-icon"><ChatIcon name="sparkles" size={20} /></div>
            <h2>Your research starts here</h2>
            <p>Ask a question about the filings you want to explore.</p>
          </div>
        ) : (
          <div className="message-list">
            {messages.map((message) => {
              const content = messageText(message)
              const isUser = message.role === 'user'

              return (
                <article
                  className={`message-row ${isUser ? 'from-user' : 'from-assistant'}`}
                  key={message.id}
                >
                  {isUser ? (
                    <>
                      <div className="user-message">{content}</div>
                      <span aria-hidden="true" className="message-avatar user-avatar">A</span>
                    </>
                  ) : (
                    <>
                      <span aria-hidden="true" className="message-avatar assistant-avatar">
                        <ChatIcon name="sparkles" size={16} />
                      </span>
                      <div className="assistant-message">
                        <div className="assistant-message-heading">
                          <span>Document Copilot</span>
                          <span className="preview-tag">PREVIEW</span>
                        </div>
                        <div className="assistant-message-content">
                          {content || (isBusy ? <span className="typing-indicator"><i /><i /><i /></span> : null)}
                        </div>
                      </div>
                    </>
                  )}
                </article>
              )
            })}
            {isBusy && !messages.some((message) => message.role === 'assistant' && messageText(message)) && (
              <div className="assistant-thinking" role="status">
                <span className="thinking-dot" />
                Preparing a preview response…
              </div>
            )}
          </div>
        )}
        <div ref={messageEndRef} />
      </div>

      <div className="conversation-composer">
        {error && (
          <div className="inline-error chat-error" role="alert">
            <span>{error.message}</span>
            <button onClick={clearError} type="button">Dismiss</button>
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
