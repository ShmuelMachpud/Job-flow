import { Fragment } from 'react'
import type { Job } from '../types/jobs.types.ts'

// Workplace, recruiting company and location, without the ones that are missing
export function JobSummary({ job }: { job: Job }) {
  const parts = [
    job.companyName,
    job.viaCompanyName && `מגייסת: ${job.viaCompanyName}`,
    job.location,
  ].filter((part) => part !== null)

  return parts.map((part, index) => (
    <Fragment key={index}>
      {index > 0 && ' · '}
      <bdi>{part}</bdi>
    </Fragment>
  ))
}
