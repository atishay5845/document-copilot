import { useState, type FormEvent, type KeyboardEvent } from 'react'

import { ChatIcon } from './ChatIcon'

interface ChatComposerProps {
  onSubmit: (text: string) => void
  isBusy?: boolean
  isDisabled?: boolean
  onStop?: () => void
  placeholder?: string
}

export function ChatComposer({
  onSubmit,
  isBusy = false,
  isDisabled = false,
  onStop,
  placeholder = 'Ask about a company, filing, or financial trend...',
}: ChatComposerProps) {
  const [value, setValue] = useState('')

  function submit() {
    const text = value.trim()
    if (!text || isBusy || isDisabled) {
      return
    }

    onSubmit(text)
    setValue('')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    submit()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      submit()
    }
  }

  return (
    <div className="composer-wrap">
      <form className="chat-composer" onSubmit={handleSubmit}>
        <textarea
          aria-label="Your message"
          rows={1}
          value={value}
          disabled={isDisabled}
          placeholder={placeholder}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
        />
        <div className="composer-footer">
          <span className="composer-hint">Enter to send · Shift + Enter for a new line</span>
          {isBusy ? (
            <button
              aria-label="Stop generating"
              className="composer-send is-stop"
              type="button"
              onClick={onStop}
            >
              <ChatIcon name="stop" size={16} />
            </button>
          ) : (
            <button
              aria-label="Send message"
              className="composer-send"
              type="submit"
              disabled={!value.trim() || isDisabled}
            >
              <ChatIcon name="arrow-up" size={18} />
            </button>
          )}
        </div>
      </form>
      <p className="composer-disclaimer">
        Preview mode · responses are not yet grounded in filing sources.
      </p>
    </div>
  )
}
