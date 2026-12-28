import { Fragment } from 'react'
import type { Job } from '../types/jobs.types.ts'
import { UNKNOWN_WORKPLACE_LABEL } from '../utils/jobLabels.ts'

// Workplace and location. Only a missing workplace is mentioned
export function JobSummary({ job }: { job: Job }) {
  const parts = [job.companyName ?? UNKNOWN_WORKPLACE_LABEL, job.location].filter(
    (part) => part !== null,
  )

  return parts.map((part, index) => (
    <Fragment key={index}>
      {index > 0 && ' · '}
      <bdi>{part}</bdi>
    </Fragment>
  ))
}
