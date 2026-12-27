import { requestDelete, requestJson } from '../../../shared/api/request.ts'
import type { Cv, NewCvInput } from '../types/cvs.types.ts'

const BASE_URL = '/api/cvs'

export function getCvFileUrl(id: number): string {
  return `${BASE_URL}/${id}/file`
}

export async function fetchCvs(signal?: AbortSignal): Promise<Cv[]> {
  const body = await requestJson<{ cvs: Cv[] }>('GET', BASE_URL, { signal })
  return body.cvs
}

export async function createCv({ name, file }: NewCvInput): Promise<Cv> {
  const params = new URLSearchParams({ name, fileName: file.name })
  const body = await requestJson<{ cv: Cv }>('POST', `${BASE_URL}?${params}`, { body: file })
  return body.cv
}

export async function renameCv(id: number, name: string): Promise<Cv> {
  const body = await requestJson<{ cv: Cv }>('PUT', `${BASE_URL}/${id}`, { body: { name } })
  return body.cv
}

export async function deleteCv(id: number): Promise<void> {
  await requestDelete(`${BASE_URL}/${id}`)
}
