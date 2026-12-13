import type { SourceCitation } from '../../lib/citations'
import { ChatIcon } from './ChatIcon'

interface SourceDrawerProps {
  isOpen: boolean
  citations: SourceCitation[]
  selectedCitationId: string | null
  onSelectCitation: (id: string) => void
  onClose: () => void
}

export function SourceDrawer({
  isOpen,
  citations,
  selectedCitationId,
  onSelectCitation,
  onClose,
}: SourceDrawerProps) {
  if (!isOpen) {
    return null
  }

  return (
    <>
      {/* Mobile / tablet backdrop */}
      <button
        type="button"
        aria-label="Close sources panel"
        onClick={onClose}
        className="fixed inset-0 z-30 bg-[#111827]/35 lg:hidden"
      />

      <aside
        aria-label="Source references"
        className="fixed inset-y-0 right-0 z-40 flex w-full max-w-[380px] flex-col border-l border-[#E5E7EB] bg-[#F8FAFC] lg:static lg:z-auto lg:w-[360px] lg:shrink-0 xl:w-[390px]"
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#E5E7EB] bg-[#FFFFFF] px-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#EFF6FF] text-[#2563EB]">
              <ChatIcon name="file-text" size={14} />
            </span>
            <h2 className="text-sm font-semibold text-[#111827]">Sources</h2>
            <span className="rounded-full border border-[#E5E7EB] bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-medium text-[#64748B]">
              {citations.length}
            </span>
          </div>

          <button
            type="button"
            aria-label="Close sources"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#111827]"
          >
            <ChatIcon name="close" size={16} />
          </button>
        </div>

        <div className="thin-scrollbar flex-1 overflow-y-auto p-4">
          {citations.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-4 py-12 text-center">
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] text-[#64748B]">
                <ChatIcon name="book" size={18} />
              </div>
              <p className="text-sm font-medium text-[#111827]">
                No sources cited yet
              </p>
              <p className="mt-1.5 max-w-[260px] text-xs leading-relaxed text-[#64748B]">
                When assistant responses include retrieved citations, document
                metadata, page numbers, and passages will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {citations.map((citation) => {
                const isSelected = citation.id === selectedCitationId
                return (
                  <article
                    key={citation.id}
                    onClick={() => onSelectCitation(citation.id)}
                    className={`cursor-pointer rounded-xl border p-3.5 transition-colors ${
                      isSelected
                        ? 'border-[#2563EB] bg-[#FFFFFF] ring-2 ring-[#2563EB]/10'
                        : 'border-[#E5E7EB] bg-[#FFFFFF] hover:border-[#CBD5E1]'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <span
                        className={`inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold ${
                          isSelected
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-[#EFF6FF] text-[#2563EB]'
                        }`}
                      >
                        {citation.index}
                      </span>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-xs leading-snug font-semibold text-[#111827] break-words">
                          {citation.title}
                        </h3>

                        {(citation.ticker ||
                          citation.form ||
                          citation.filingDate ||
                          citation.page !== undefined ||
                          citation.section) && (
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#64748B]">
                            {citation.ticker && (
                              <span className="rounded bg-[#F8FAFC] px-1.5 py-0.5 font-medium text-[#111827] ring-1 ring-[#E5E7EB]">
                                {citation.ticker}
                              </span>
                            )}
                            {citation.form && (
                              <span className="rounded bg-[#EFF6FF] px-1.5 py-0.5 font-medium text-[#1D4ED8]">
                                {citation.form}
                              </span>
                            )}
                            {citation.page !== undefined && (
                              <span className="rounded bg-[#F8FAFC] px-1.5 py-0.5 ring-1 ring-[#E5E7EB]">
                                Page {citation.page}
                              </span>
                            )}
                            {citation.section && (
                              <span className="truncate">{citation.section}</span>
                            )}
                            {citation.filingDate && (
                              <span>{citation.filingDate}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {citation.excerpt && (
                      <blockquote className="mt-3 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-2.5 text-xs leading-relaxed text-[#334155]">
                        “{citation.excerpt}”
                      </blockquote>
                    )}

                    {citation.filename && citation.filename !== citation.title && (
                      <p className="mt-2 truncate text-[11px] text-[#64748B]">
                        File: {citation.filename}
                      </p>
                    )}

                    {citation.url && (
                      <div className="mt-3 border-t border-[#E5E7EB] pt-2.5">
                        <a
                          href={citation.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(event) => event.stopPropagation()}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] transition-colors hover:text-[#1D4ED8]"
                        >
                          <ChatIcon name="external-link" size={13} />
                          <span>Open original filing</span>
                        </a>
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </aside>
    </>
  )
}
