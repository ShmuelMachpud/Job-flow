import { Fragment, type ReactNode } from 'react'
import Link from '@mui/material/Link'
import { Link as RouterLink } from 'react-router'
import type { Job } from '../types/jobs.types.ts'
import { UNKNOWN_WORKPLACE_LABEL } from '../utils/jobLabels.ts'

interface JobSummaryProps {
  job: Job
  // Links to the companies' pages. Not for use inside another link
  withLinks?: boolean
  withRecruiter?: boolean
}

// Workplace, recruiting company and location. Only a missing workplace is mentioned
export function JobSummary({ job, withLinks = false, withRecruiter = true }: JobSummaryProps) {
  const toCompany = (id: number | null, name: string): ReactNode =>
    withLinks && id !== null ? (
      <Link component={RouterLink} to={`/companies/${id}`}>
        {name}
      </Link>
    ) : (
      name
    )

  const parts = [
    toCompany(job.companyId, job.companyName ?? UNKNOWN_WORKPLACE_LABEL),
    withRecruiter && job.viaCompanyName && (
      <>מגייסת: {toCompany(job.viaCompanyId, job.viaCompanyName)}</>
    ),
    job.location,
  ].filter((part) => part !== null && part !== false)

  return parts.map((part, index) => (
    <Fragment key={index}>
      {index > 0 && ' · '}
      <bdi>{part}</bdi>
    </Fragment>
  ))
}
