import { Fragment, useState, type ReactNode } from 'react'

import type { SourceCitation } from '../../lib/citations'
import { ChatIcon } from './ChatIcon'

interface MarkdownContentProps {
  content: string
  citations?: SourceCitation[]
  onSelectCitation?: (citation: SourceCitation) => void
}

function safeHref(url: string): string | null {
  try {
    const parsed = new URL(url)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString()
    }
  } catch {
    return null
  }
  return null
}

function renderInlineTokens(
  text: string,
  citations: SourceCitation[],
  onSelectCitation?: (citation: SourceCitation) => void,
): ReactNode[] {
  const tokenPattern =
    /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\[(\d+)\])/g
  const nodes: ReactNode[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = tokenPattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index))
    }

    const token = match[0]
    const key = `${match.index}-${token}`

    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="rounded border border-[#E5E7EB] bg-[#F8FAFC] px-1.5 py-0.5 font-mono text-[12.5px] text-[#111827]"
        >
          {token.slice(1, -1)}
        </code>,
      )
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key} className="font-semibold text-[#111827]">
          {token.slice(2, -2)}
        </strong>,
      )
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key} className="italic">
          {token.slice(1, -1)}
        </em>,
      )
    } else if (match[2] && match[3]) {
      const href = safeHref(match[3])
      if (href) {
        nodes.push(
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#2563EB] underline decoration-[#2563EB]/40 underline-offset-2 hover:text-[#1D4ED8] hover:decoration-[#1D4ED8]"
          >
            {match[2]}
          </a>,
        )
      } else {
        nodes.push(token)
      }
    } else if (match[4]) {
      const citationIndex = Number.parseInt(match[4], 10)
      const matchedCitation = citations.find((item) => item.index === citationIndex)
      if (matchedCitation && onSelectCitation) {
        nodes.push(
          <button
            key={key}
            type="button"
            onClick={() => onSelectCitation(matchedCitation)}
            title={`${matchedCitation.title}${matchedCitation.page ? ` (p. ${matchedCitation.page})` : ''}`}
            className="mx-0.5 inline-flex h-5 min-w-5 -translate-y-0.5 items-center justify-center rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-1.5 text-[11px] font-semibold text-[#2563EB] transition-colors hover:border-[#2563EB] hover:bg-[#2563EB] hover:text-white"
          >
            {citationIndex}
          </button>,
        )
      } else {
        nodes.push(
          <span
            key={key}
            className="mx-0.5 inline-flex h-4.5 min-w-4.5 -translate-y-0.5 items-center justify-center rounded border border-[#E5E7EB] bg-[#F8FAFC] px-1 text-[10px] font-semibold text-[#64748B]"
          >
            {citationIndex}
          </span>,
        )
      }
    }

    lastIndex = match.index + token.length
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex))
  }

  return nodes
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false)

  function handleCopy() {
    void navigator.clipboard?.writeText(code).then(() => {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    })
  }

  return (
    <div className="my-3 overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F8FAFC]">
      <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-white px-3 py-1.5 text-[11px] font-medium text-[#64748B]">
        <span className="uppercase tracking-wider">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#111827]"
        >
          <ChatIcon name={copied ? 'check' : 'copy'} size={12} />
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 font-mono text-[12.5px] leading-relaxed text-[#111827]">
        <code>{code}</code>
      </pre>
    </div>
  )
}

function isTableDivider(line: string): boolean {
  const trimmed = line.trim()
  return /^\|?(\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/.test(trimmed)
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '')
  return trimmed.split('|').map((cell) => cell.trim())
}

export function MarkdownContent({
  content,
  citations = [],
  onSelectCitation,
}: MarkdownContentProps) {
  const lines = content.replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]
    const trimmed = line.trim()

    if (!trimmed) {
      i += 1
      continue
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const language = trimmed.slice(3).trim()
      const codeLines: string[] = []
      i += 1
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i])
        i += 1
      }
      i += 1
      blocks.push(<CodeBlock key={`code-${i}`} language={language} code={codeLines.join('\n')} />)
      continue
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      blocks.push(<hr key={`hr-${i}`} className="my-4 border-t border-[#E5E7EB]" />)
      i += 1
      continue
    }

    // Headings
    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed)
    if (headingMatch) {
      const level = headingMatch[1].length
      const text = headingMatch[2]
      const inline = renderInlineTokens(text, citations, onSelectCitation)
      if (level === 1) {
        blocks.push(
          <h2 key={`h-${i}`} className="mt-4 mb-2 text-lg font-semibold tracking-tight text-[#111827] first:mt-0">
            {inline}
          </h2>,
        )
      } else if (level === 2) {
        blocks.push(
          <h3 key={`h-${i}`} className="mt-4 mb-1.5 text-base font-semibold tracking-tight text-[#111827] first:mt-0">
            {inline}
          </h3>,
        )
      } else {
        blocks.push(
          <h4 key={`h-${i}`} className="mt-3 mb-1 text-sm font-semibold text-[#111827] first:mt-0">
            {inline}
          </h4>,
        )
      }
      i += 1
      continue
    }

    // Table
    if (
      line.includes('|') &&
      i + 1 < lines.length &&
      isTableDivider(lines[i + 1])
    ) {
      const headers = splitTableRow(line)
      i += 2
      const rows: string[][] = []
      while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
        rows.push(splitTableRow(lines[i]))
        i += 1
      }
      blocks.push(
        <div
          key={`table-${i}`}
          className="my-3 overflow-x-auto rounded-lg border border-[#E5E7EB] bg-white"
        >
          <table className="w-full border-collapse text-left text-[13px]">
            <thead className="border-b border-[#E5E7EB] bg-[#F8FAFC]">
              <tr>
                {headers.map((header, idx) => (
                  <th key={idx} className="px-3 py-2 font-semibold text-[#111827]">
                    {renderInlineTokens(header, citations, onSelectCitation)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {rows.map((row, rowIdx) => (
                <tr key={rowIdx} className="hover:bg-[#F8FAFC]/60">
                  {headers.map((_, colIdx) => (
                    <td key={colIdx} className="px-3 py-2 text-[#334155]">
                      {renderInlineTokens(row[colIdx] ?? '', citations, onSelectCitation)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      )
      continue
    }

    // Blockquote
    if (trimmed.startsWith('> ')) {
      const quoteLines: string[] = []
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2))
        i += 1
      }
      blocks.push(
        <blockquote
          key={`quote-${i}`}
          className="my-3 border-l-2 border-[#2563EB] bg-[#EFF6FF]/60 py-2 pr-3 pl-3.5 text-[13.5px] leading-relaxed text-[#334155]"
        >
          {quoteLines.map((qLine, idx) => (
            <p key={idx} className="m-0">
              {renderInlineTokens(qLine, citations, onSelectCitation)}
            </p>
          ))}
        </blockquote>,
      )
      continue
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = []
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''))
        i += 1
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-2.5 list-disc space-y-1.5 pl-5 text-[14px] leading-relaxed text-[#1F2937]">
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineTokens(item, citations, onSelectCitation)}</li>
          ))}
        </ul>,
      )
      continue
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = []
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''))
        i += 1
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-2.5 list-decimal space-y-1.5 pl-5 text-[14px] leading-relaxed text-[#1F2937]">
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineTokens(item, citations, onSelectCitation)}</li>
          ))}
        </ol>,
      )
      continue
    }

    // Paragraph (collect consecutive non-special lines)
    const paraLines: string[] = []
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('> ') &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !(lines[i].includes('|') && i + 1 < lines.length && isTableDivider(lines[i + 1]))
    ) {
      paraLines.push(lines[i].trim())
      i += 1
    }

    blocks.push(
      <p key={`p-${i}`} className="my-2.5 text-[14.5px] leading-[1.7] text-[#1F2937] first:mt-0 last:mb-0">
        {paraLines.map((pLine, idx) => (
          <Fragment key={idx}>
            {idx > 0 && ' '}
            {renderInlineTokens(pLine, citations, onSelectCitation)}
          </Fragment>
        ))}
      </p>,
    )
  }

  return <div className="min-w-0 break-words">{blocks}</div>
}
