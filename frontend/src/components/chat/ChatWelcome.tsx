import { ChatComposer } from './ChatComposer'
import { ChatIcon } from './ChatIcon'

const starterPrompts = [
  {
    tag: 'Annual Filing',
    text: 'Summarize Apple’s latest annual filing',
  },
  {
    tag: 'Revenue Mix',
    text: 'Compare revenue mix across companies',
  },
  {
    tag: 'Cash Flow',
    text: 'What changed in cash flow year over year?',
  },
]

interface ChatWelcomeProps {
  isCreating: boolean
  error: string
  onStart: (text: string) => void
}

export function ChatWelcome({
  isCreating,
  error,
  onStart,
}: ChatWelcomeProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[#FFFFFF]">
      <div className="thin-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-8 sm:px-6">
        <div className="m-auto w-full max-w-[740px] py-4 text-center">
          <div className="mx-auto mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[#DBEAFE] bg-[#EFF6FF] text-[#2563EB]">
            <ChatIcon name="book" size={22} />
          </div>

          <p className="text-[11px] font-semibold tracking-wider text-[#2563EB] uppercase">
            Your filings, with context
          </p>

          <h1 className="mt-2.5 text-2xl font-semibold tracking-tight text-[#111827] sm:text-4xl">
            Research that starts with the source
          </h1>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#64748B]">
            Explore company filings in a distraction-free research workspace built
            for financial analysts.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-1.5 text-xs text-[#64748B]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
            <span>
              <strong className="font-medium text-[#111827]">Preview mode</strong>
              {' '}— responses are not yet grounded in filing sources
            </span>
          </div>

          <div className="mt-9 text-left">
            <p className="mb-2.5 text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
              Suggested research questions
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {starterPrompts.map((prompt) => (
                <button
                  className="group flex flex-col justify-between gap-4 rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] p-4 text-left transition-colors hover:border-[#2563EB] hover:bg-[#EFF6FF]/35 disabled:cursor-wait disabled:opacity-60"
                  disabled={isCreating}
                  key={prompt.text}
                  onClick={() => onStart(prompt.text)}
                  type="button"
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="rounded bg-[#F8FAFC] px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#64748B] ring-1 ring-[#E5E7EB] group-hover:bg-[#EFF6FF] group-hover:text-[#1D4ED8] group-hover:ring-[#BFDBFE]">
                      {prompt.tag}
                    </span>
                    <ChatIcon
                      name="chevron-right"
                      size={14}
                      className="text-[#94A3B8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#2563EB]"
                    />
                  </div>
                  <span className="text-xs leading-relaxed font-medium text-[#111827]">
                    {prompt.text}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[780px] shrink-0 px-4 pt-2 pb-4 sm:px-6 sm:pb-5">
        {error && (
          <p
            className="mb-2.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
            role="alert"
          >
            {error}
          </p>
        )}
        {isCreating && (
          <p
            className="mb-2 text-center text-xs font-medium text-[#64748B]"
            role="status"
          >
            Preparing your conversation…
          </p>
        )}
        <ChatComposer
          isDisabled={isCreating}
          onSubmit={onStart}
          placeholder="Ask a question about company filings..."
        />
      </div>
    </div>
  )
}
