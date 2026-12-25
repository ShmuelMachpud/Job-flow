import { ApiError } from './apiError.ts'

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE'

// Sends a request to the server and returns the JSON it answers with
export async function requestJson<T>(
  method: Method,
  url: string,
  options: { body?: unknown; signal?: AbortSignal } = {},
): Promise<T> {
  const res = await send(method, url, options)
  return (await res.json()) as T
}

export async function requestDelete(url: string): Promise<void> {
  await send('DELETE', url, {})
}

async function send(
  method: Method,
  url: string,
  { body, signal }: { body?: unknown; signal?: AbortSignal },
): Promise<Response> {
  const res = await fetch(url, {
    method,
    signal,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!res.ok) throw new ApiError(res.status)
  return res
}
