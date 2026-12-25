import { requestDelete, requestJson } from '../../../shared/api/request.ts'
import type { Platform, PlatformInput } from '../types/platforms.types.ts'

const BASE_URL = '/api/platforms'

export async function fetchPlatforms(signal?: AbortSignal): Promise<Platform[]> {
  const body = await requestJson<{ platforms: Platform[] }>('GET', BASE_URL, { signal })
  return body.platforms
}

export async function createPlatform(input: PlatformInput): Promise<Platform> {
  const body = await requestJson<{ platform: Platform }>('POST', BASE_URL, { body: input })
  return body.platform
}

export async function updatePlatform(id: number, input: PlatformInput): Promise<Platform> {
  const body = await requestJson<{ platform: Platform }>('PUT', `${BASE_URL}/${id}`, {
    body: input,
  })
  return body.platform
}

export async function deletePlatform(id: number): Promise<void> {
  await requestDelete(`${BASE_URL}/${id}`)
}
