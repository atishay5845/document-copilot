import { supabase } from './supabase'

export interface HttpOptions extends Omit<RequestInit, 'headers'> {
  headers?: Record<string, string>
  timeoutMs?: number
}

export class ApiError extends Error {
  readonly status: number
  readonly body: unknown
  readonly isNetworkError: boolean

  constructor(
    message: string,
    options: {
      status: number
      body: unknown
      isNetworkError?: boolean
    },
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = options.status
    this.body = options.body
    this.isNetworkError = options.isNetworkError ?? false
  }
}

async function readResponseBody(response: Response): Promise<unknown> {
  const contentType = response.headers.get('content-type') ?? ''

  if (contentType.includes('application/json')) {
    return response.json()
  }

  return response.text()
}

async function parseErrorBody(body: unknown): Promise<string> {
  if (typeof body === 'string' && body.trim()) {
    return body
  }

  if (
    typeof body === 'object' &&
    body !== null &&
    'detail' in body &&
    typeof body.detail === 'string'
  ) {
    return body.detail
  }

  return 'Request failed'
}

export async function http<T>(
  path: string,
  options: HttpOptions = {},
): Promise<T> {
  const { timeoutMs = 30_000, headers, ...requestOptions } = options
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs)

  try {
    const { data } = await supabase.auth.getSession()
    const accessToken = data.session?.access_token
    const requestHeaders = new Headers(headers)

    if (accessToken) {
      requestHeaders.set('Authorization', `Bearer ${accessToken}`)
    }

    if (
      requestOptions.body &&
      !(requestOptions.body instanceof FormData) &&
      !requestHeaders.has('Content-Type')
    ) {
      requestHeaders.set('Content-Type', 'application/json')
    }

    const response = await fetch(path, {
      ...requestOptions,
      headers: requestHeaders,
      signal: controller.signal,
    })
    const body = await readResponseBody(response)

    if (!response.ok) {
      throw new ApiError(await parseErrorBody(body), {
        status: response.status,
        body,
      })
    }

    return body as T
  } catch (error) {
    if (error instanceof ApiError) {
      throw error
    }

    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError('Request timed out', {
        status: 0,
        body: null,
        isNetworkError: true,
      })
    }

    throw new ApiError('Network error or CORS failure', {
      status: 0,
      body: null,
      isNetworkError: true,
    })
  } finally {
    window.clearTimeout(timeout)
  }
}
