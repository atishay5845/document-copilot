import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'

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
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const el = textareaRef.current
    if (!el) {
      return
    }
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }, [value])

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
    <div className="w-full">
      <form
        className="rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 pt-3 pb-2.5 shadow-[0_2px_10px_rgba(17,24,39,0.04)] transition-colors focus-within:border-[#2563EB] focus-within:ring-3 focus-within:ring-[#2563EB]/12"
        onSubmit={handleSubmit}
      >
        <textarea
          ref={textareaRef}
          aria-label="Your message"
          rows={1}
          value={value}
          disabled={isDisabled}
          placeholder={placeholder}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          className="block max-h-[160px] min-h-[26px] w-full resize-none bg-transparent text-sm leading-relaxed text-[#111827] placeholder:text-[#94A3B8] focus:outline-none disabled:cursor-wait"
        />

        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="text-[11px] text-[#94A3B8]">
            Enter to send · Shift + Enter for a new line
          </span>

          {isBusy ? (
            <button
              aria-label="Stop generating"
              title="Stop generating"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#111827] text-white transition-colors hover:bg-[#1E293B]"
              type="button"
              onClick={onStop}
            >
              <ChatIcon name="stop" size={14} />
            </button>
          ) : (
            <button
              aria-label="Send message"
              title="Send message"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:bg-[#F1F5F9] disabled:text-[#94A3B8]"
              type="submit"
              disabled={!value.trim() || isDisabled}
            >
              <ChatIcon name="arrow-up" size={16} />
            </button>
          )}
        </div>
      </form>

      <p className="mt-2 text-center text-[11px] text-[#94A3B8]">
        Preview mode · responses are not yet grounded in filing sources.
      </p>
    </div>
  )
}
