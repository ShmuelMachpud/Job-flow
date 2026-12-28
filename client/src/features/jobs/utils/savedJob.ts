import { cleanJobUrl, isJobPageUrl } from '../../../shared/utils/jobBoards.ts'
import type { Job, JobInput } from '../types/jobs.types.ts'

export interface SavedJobMatch {
  job: Job
  // The same job on a job board, and not only the same role at the same workplace
  sameLink: boolean
}

// Some links were saved before their board was known, so they are cleaned here too
function getBoardLinks({ url, submitTo }: Pick<JobInput, 'url' | 'submitTo'>): string[] {
  return [url, submitTo].filter(isJobPageUrl).map(cleanJobUrl)
}

function isSameText(a: string | null, b: string | null): boolean {
  const normalize = (text: string | null) => (text ?? '').trim().replace(/\s+/g, ' ').toLowerCase()
  return normalize(a) === normalize(b)
}

// Finds a job that is already saved, also from another platform. Jobs of one publication are never the same job.
export function findSavedJob(input: JobInput, jobs: Job[]): SavedJobMatch | null {
  const others = jobs.filter(
    ({ publicationId }) => publicationId === null || publicationId !== input.publicationId,
  )
  const links = getBoardLinks(input)
  const sameLink = others.find((job) => getBoardLinks(job).some((link) => links.includes(link)))
  if (sameLink) return { job: sameLink, sameLink: true }

  const similar = others.find(
    (job) =>
      input.companyName !== null &&
      isSameText(job.role, input.role) &&
      isSameText(job.companyName, input.companyName),
  )
  return similar ? { job: similar, sameLink: false } : null
}
