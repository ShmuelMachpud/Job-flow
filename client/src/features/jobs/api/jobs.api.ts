import { requestDelete, requestJson } from '../../../shared/api/request.ts'
import type { Job, JobInput, NewJobInput } from '../types/jobs.types.ts'

const BASE_URL = '/api/jobs'

export async function fetchJobs(signal?: AbortSignal): Promise<Job[]> {
  const body = await requestJson<{ jobs: Job[] }>('GET', BASE_URL, { signal })
  return body.jobs
}

export async function fetchJob(id: string, signal?: AbortSignal): Promise<Job> {
  const url = `${BASE_URL}/${encodeURIComponent(id)}`
  const body = await requestJson<{ job: Job }>('GET', url, { signal })
  return body.job
}

export async function createJob(input: NewJobInput): Promise<Job> {
  const body = await requestJson<{ job: Job }>('POST', BASE_URL, { body: input })
  return body.job
}

export async function updateJob(id: number, input: JobInput): Promise<Job> {
  const body = await requestJson<{ job: Job }>('PUT', `${BASE_URL}/${id}`, { body: input })
  return body.job
}

export async function deleteJob(id: number): Promise<void> {
  await requestDelete(`${BASE_URL}/${id}`)
}
