import type { UIMessage } from 'ai'

export interface SourceCitation {
  id: string
  index: number
  messageId: string
  title: string
  filename?: string
  url?: string
  page?: number
  section?: string
  excerpt?: string
  ticker?: string
  form?: string
  filingDate?: string
  documentId?: string
  chunkId?: string
}

type UnknownRecord = Record<string, unknown>

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readString(record: UnknownRecord, ...keys: string[]): string | undefined {
  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'string' && value.trim()) {
      return value.trim()
    }
  }
  return undefined
}

function readNumber(record: UnknownRecord, ...keys: string[]): number | undefined {
  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value
    }
  }
  return undefined
}

function extractMetadataRecord(providerMetadata: unknown): UnknownRecord {
  if (!isRecord(providerMetadata)) {
    return {}
  }

  // Provider metadata may be nested under a provider key (e.g. { copilot: { ... } })
  const flat: UnknownRecord = { ...providerMetadata }
  for (const value of Object.values(providerMetadata)) {
    if (isRecord(value)) {
      Object.assign(flat, value)
    }
  }
  return flat
}

function safeExternalUrl(value: string | undefined): string | undefined {
  if (!value) {
    return undefined
  }
  try {
    const parsed = new URL(value)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString()
    }
  } catch {
    return undefined
  }
  return undefined
}

function buildCitationFromRecord(
  record: UnknownRecord,
  messageId: string,
  index: number,
  fallbackId: string,
): SourceCitation | null {
  const title =
    readString(record, 'title', 'company_name', 'companyName', 'filename') ??
    readString(record, 'ticker')
  const url = safeExternalUrl(readString(record, 'url', 'source_url', 'sourceUrl'))
  const excerpt = readString(record, 'excerpt', 'snippet', 'content', 'quote')
  const page = readNumber(record, 'page', 'pageNumber', 'page_number')
  const section = readString(record, 'section')
  const filename = readString(record, 'filename', 'primary_document', 'primaryDocument')
  const ticker = readString(record, 'ticker')
  const form = readString(record, 'form', 'filing_type', 'filingType')
  const filingDate = readString(record, 'filing_date', 'filingDate')
  const documentId = readString(record, 'document_id', 'documentId')
  const chunkId = readString(record, 'chunk_id', 'chunkId')
  const id = readString(record, 'id', 'sourceId', 'citationId') ?? fallbackId

  if (!title && !url && !excerpt && !filename) {
    return null
  }

  return {
    id,
    index,
    messageId,
    title: title ?? filename ?? url ?? `Source ${index}`,
    filename,
    url,
    page,
    section,
    excerpt,
    ticker,
    form,
    filingDate,
    documentId,
    chunkId,
  }
}

export function extractMessageCitations(message: UIMessage): SourceCitation[] {
  const citations: SourceCitation[] = []
  const seenIds = new Set<string>()

  function pushCitation(citation: SourceCitation | null) {
    if (!citation || seenIds.has(citation.id)) {
      return
    }
    seenIds.add(citation.id)
    citations.push({
      ...citation,
      index: citations.length + 1,
    })
  }

  for (let partIdx = 0; partIdx < message.parts.length; partIdx += 1) {
    const part = message.parts[partIdx]

    if (part.type === 'source-url') {
      const meta = extractMetadataRecord(part.providerMetadata)
      pushCitation({
        id: part.sourceId || `${message.id}-url-${partIdx}`,
        index: citations.length + 1,
        messageId: message.id,
        title: part.title?.trim() || readString(meta, 'title', 'filename') || part.url,
        filename: readString(meta, 'filename'),
        url: safeExternalUrl(part.url),
        page: readNumber(meta, 'page', 'pageNumber', 'page_number'),
        section: readString(meta, 'section'),
        excerpt: readString(meta, 'excerpt', 'snippet', 'content'),
        ticker: readString(meta, 'ticker'),
        form: readString(meta, 'form'),
        filingDate: readString(meta, 'filing_date', 'filingDate'),
        documentId: readString(meta, 'document_id', 'documentId'),
        chunkId: readString(meta, 'chunk_id', 'chunkId'),
      })
      continue
    }

    if (part.type === 'source-document') {
      const meta = extractMetadataRecord(part.providerMetadata)
      pushCitation({
        id: part.sourceId || `${message.id}-doc-${partIdx}`,
        index: citations.length + 1,
        messageId: message.id,
        title: part.title?.trim() || part.filename || `Document ${citations.length + 1}`,
        filename: part.filename,
        url: safeExternalUrl(readString(meta, 'url', 'source_url', 'sourceUrl')),
        page: readNumber(meta, 'page', 'pageNumber', 'page_number'),
        section: readString(meta, 'section'),
        excerpt: readString(meta, 'excerpt', 'snippet', 'content'),
        ticker: readString(meta, 'ticker'),
        form: readString(meta, 'form'),
        filingDate: readString(meta, 'filing_date', 'filingDate'),
        documentId: readString(meta, 'document_id', 'documentId'),
        chunkId: readString(meta, 'chunk_id', 'chunkId'),
      })
      continue
    }

    if (part.type === 'text' && Array.isArray(part.citations)) {
      for (let idx = 0; idx < part.citations.length; idx += 1) {
        const raw = part.citations[idx]
        if (isRecord(raw)) {
          pushCitation(
            buildCitationFromRecord(
              raw,
              message.id,
              citations.length + 1,
              `${message.id}-text-cit-${partIdx}-${idx}`,
            ),
          )
        }
      }
      continue
    }

    if (part.type.startsWith('data-') && 'data' in part) {
      const payload = part.data
      const items = Array.isArray(payload)
        ? payload
        : isRecord(payload) && Array.isArray(payload.citations)
          ? payload.citations
          : isRecord(payload) && Array.isArray(payload.sources)
            ? payload.sources
            : isRecord(payload)
              ? [payload]
              : []

      for (let idx = 0; idx < items.length; idx += 1) {
        const item = items[idx]
        if (isRecord(item)) {
          pushCitation(
            buildCitationFromRecord(
              item,
              message.id,
              citations.length + 1,
              `${message.id}-data-${partIdx}-${idx}`,
            ),
          )
        }
      }
    }
  }

  return citations
}
