import type { Job } from '../types/jobs.types.ts'
import { isClosed } from './jobStatus.ts'

// The contact is the job's own contact, or the one that published it
export function isContactJob(job: Job, contactId: number): boolean {
  return job.contactId === contactId || job.publishedByContactId === contactId
}

export function putClosedLast(jobs: Job[]): Job[] {
  return jobs.toSorted((a, b) => Number(isClosed(a)) - Number(isClosed(b)))
}
