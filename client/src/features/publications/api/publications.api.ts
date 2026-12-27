import { requestDelete, requestJson } from '../../../shared/api/request.ts'
import type { NewPublicationInput, Publication, PublicationInput } from '../types/publications.types.ts'

const BASE_URL = '/api/publications'

export async function fetchPublications(signal?: AbortSignal): Promise<Publication[]> {
  const body = await requestJson<{ publications: Publication[] }>('GET', BASE_URL, { signal })
  return body.publications
}

export async function fetchPublication(id: string, signal?: AbortSignal): Promise<Publication> {
  const url = `${BASE_URL}/${encodeURIComponent(id)}`
  const body = await requestJson<{ publication: Publication }>('GET', url, { signal })
  return body.publication
}

export async function createPublication(input: NewPublicationInput): Promise<Publication> {
  const body = await requestJson<{ publication: Publication }>('POST', BASE_URL, { body: input })
  return body.publication
}

export async function updatePublication(id: number, input: PublicationInput): Promise<Publication> {
  const body = await requestJson<{ publication: Publication }>('PUT', `${BASE_URL}/${id}`, {
    body: input,
  })
  return body.publication
}

export async function deletePublication(id: number): Promise<void> {
  await requestDelete(`${BASE_URL}/${id}`)
}
