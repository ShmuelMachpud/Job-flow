import { ApiError } from '../../../shared/api/apiError.ts'
import type { Platform, PlatformInput } from '../types/platforms.types.ts'

const BASE_URL = '/api/platforms'

export async function fetchPlatforms(signal?: AbortSignal): Promise<Platform[]> {
  const res = await request(BASE_URL, { signal })
  const body = (await res.json()) as { platforms: Platform[] }
  return body.platforms
}

export async function createPlatform(input: PlatformInput): Promise<Platform> {
  return readPlatform(await request(BASE_URL, withJson('POST', input)))
}

export async function updatePlatform(id: number, input: PlatformInput): Promise<Platform> {
  return readPlatform(await request(`${BASE_URL}/${id}`, withJson('PUT', input)))
}

export async function deletePlatform(id: number): Promise<void> {
  await request(`${BASE_URL}/${id}`, { method: 'DELETE' })
}

async function request(url: string, init: RequestInit): Promise<Response> {
  const res = await fetch(url, init)
  if (!res.ok) throw new ApiError(res.status)
  return res
}

function withJson(method: string, input: PlatformInput): RequestInit {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }
}

async function readPlatform(res: Response): Promise<Platform> {
  const body = (await res.json()) as { platform: Platform }
  return body.platform
}
