import { ChatComposer } from './ChatComposer'
import { ChatIcon } from './ChatIcon'

const starterPrompts = [
  'Summarize Apple’s latest annual filing',
  'Compare revenue mix across companies',
  'What changed in cash flow year over year?',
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
    <div className="welcome-stage">
      <div className="welcome-content">
        <div className="welcome-emblem">
          <ChatIcon name="book" size={23} />
          <span className="emblem-sparkle"><ChatIcon name="sparkles" size={13} /></span>
        </div>
        <p className="welcome-overline">YOUR FILINGS, WITH CONTEXT</p>
        <h1>
          Research that starts
          <br />
          <span>with the source.</span>
        </h1>
        <p className="welcome-description">
          Explore company filings with a focused research workspace built for
          analysts.
        </p>

        <div className="preview-notice">
          <span className="preview-indicator" />
          <span>
            Preview mode
            <span className="preview-detail"> — responses are not yet grounded in filing sources</span>
          </span>
        </div>

        <div className="starter-prompts">
          <p className="starter-label">A FEW PLACES TO BEGIN</p>
          <div className="starter-grid">
            {starterPrompts.map((prompt, index) => (
              <button
                className="starter-card"
                disabled={isCreating}
                key={prompt}
                onClick={() => onStart(prompt)}
                type="button"
              >
                <span className={`starter-number starter-number-${index + 1}`}>
                  0{index + 1}
                </span>
                <span>{prompt}</span>
                <span aria-hidden="true" className="starter-arrow">↗</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="welcome-composer">
        {error && <p className="inline-error" role="alert">{error}</p>}
        {isCreating && (
          <p className="creating-thread" role="status">Preparing your conversation…</p>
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
