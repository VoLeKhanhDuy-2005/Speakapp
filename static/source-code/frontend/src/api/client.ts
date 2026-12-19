import { apiBase } from '@/config'
import { ApiError, type ApiErrorBody } from './errors'

type GetToken = () => Promise<string> | string | null
type RenewToken = () => Promise<string | null>
type OnUnauthorized = () => void | Promise<void>

let injectedGetToken: GetToken = () => null
let injectedRenewToken: RenewToken = async () => null
let injectedOnUnauthorized: OnUnauthorized = () => undefined

export function configureApi(options: {
  getToken?: GetToken
  renewToken?: RenewToken
  onUnauthorized?: OnUnauthorized
}): void {
  if (options.getToken) injectedGetToken = options.getToken
  if (options.renewToken) injectedRenewToken = options.renewToken
  if (options.onUnauthorized) injectedOnUnauthorized = options.onUnauthorized
}

export interface ApiFetchOptions {
  method?: 'GET' | 'POST' | 'PUT'
  body?: unknown
  signal?: AbortSignal
  skipAuth?: boolean
}

async function doFetch(
  path: string,
  method: string,
  headers: Record<string, string>,
  body: unknown,
  signal: AbortSignal | undefined,
): Promise<Response> {
  try {
    return await fetch(`${apiBase}${path}`, {
      method,
      headers,
      signal,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') throw e
    throw new ApiError(0, 'NETWORK', 'Lỗi mạng', e)
  }
}

async function parsePayload(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return null
  try { return JSON.parse(text) } catch { return text }
}

function toApiError(response: Response, payload: unknown): ApiError {
  const errBody: Partial<ApiErrorBody> =
    typeof payload === 'object' && payload !== null ? (payload as ApiErrorBody) : {}
  return new ApiError(
    response.status,
    errBody.error ?? `HTTP_${response.status}`,
    errBody.message ?? errBody.hint ?? '',
    payload,
  )
}

async function authHeaders(skipAuth: boolean, hasBody: boolean): Promise<Record<string, string>> {
  const headers: Record<string, string> = {}
  if (hasBody) headers['Content-Type'] = 'application/json'
  if (!skipAuth) {
    const token = await injectedGetToken()
    if (token) headers['Authorization'] = `Bearer ${token}`
  }
  return headers
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { method = 'GET', body, signal, skipAuth = false } = options
  const hasBody = body !== undefined

  let headers = await authHeaders(skipAuth, hasBody)
  let response = await doFetch(path, method, headers, body, signal)

  if (!skipAuth && response.status === 401) {
    const newToken = await injectedRenewToken()
    if (newToken) {
      headers = { ...headers, Authorization: `Bearer ${newToken}` }
      response = await doFetch(path, method, headers, body, signal)
    }
    if (response.status === 401) {
      await injectedOnUnauthorized()
    }
  }

  const payload = await parsePayload(response)
  if (!response.ok) throw toApiError(response, payload)
  return payload as T
}
