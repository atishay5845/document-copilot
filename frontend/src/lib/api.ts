import type { UIMessage } from 'ai'

import { env } from './env'
import { http, type HttpOptions } from './http'

export interface ChatThread {
  id: string
  user_id: string
  title: string | null
  created_at: string
  updated_at: string
}

export interface ChatMessageRecord {
  id: string
  thread_id: string
  role: string
  content: string
  message: UIMessage | null
  created_at: string
}

function url(path: string): string {
  return `${env.apiBaseUrl}${path.startsWith('/') ? path : `/${path}`}`
}

async function get<T>(path: string, options?: HttpOptions): Promise<T> {
  return http<T>(url(path), { ...options, method: 'GET' })
}

async function post<T>(
  path: string,
  body?: unknown,
  options?: HttpOptions,
): Promise<T> {
  return http<T>(url(path), {
    ...options,
    method: 'POST',
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

async function put<T>(
  path: string,
  body?: unknown,
  options?: HttpOptions,
): Promise<T> {
  return http<T>(url(path), {
    ...options,
    method: 'PUT',
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

async function patch<T>(
  path: string,
  body?: unknown,
  options?: HttpOptions,
): Promise<T> {
  return http<T>(url(path), {
    ...options,
    method: 'PATCH',
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

async function deleteRequest<T>(
  path: string,
  options?: HttpOptions,
): Promise<T> {
  return http<T>(url(path), { ...options, method: 'DELETE' })
}

export const api = {
  get,
  post,
  put,
  patch,
  delete: deleteRequest,
  listChatThreads: () => get<ChatThread[]>('/chat/threads'),
  createChatThread: (title: string) =>
    post<ChatThread>('/chat/threads', { title }),
  getChatMessages: (threadId: string) =>
    get<ChatMessageRecord[]>(
      `/chat/threads/${encodeURIComponent(threadId)}/messages`,
    ),
}
