import type { ReactNode } from 'react'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import { Link as RouterLink } from 'react-router'
import { CellNote, DataTable, type Column } from '../../../shared/components/DataTable.tsx'
import { formatDate, formatDaysAgo } from '../../../shared/utils/date.ts'
import type { Sort } from '../../../shared/utils/sort.ts'
import { SUBMIT_METHOD_LABELS } from '../../submissions/utils/submissionLabels.ts'
import { TaskDateChip } from '../../tasks/components/TaskDateChip.tsx'
import type { Job } from '../types/jobs.types.ts'
import { FIT_LABELS } from '../utils/jobLabels.ts'
import { isClosed } from '../utils/jobStatus.ts'
import { getThroughName, type JobSortKey } from '../utils/jobTable.ts'
import { JobSummary } from './JobSummary.tsx'
import { JobUpdateButton } from './JobUpdateButton.tsx'
import { StageChip } from './StageChip.tsx'

interface JobsTableProps {
  jobs: Job[]
  sort: Sort<JobSortKey>
  onSort: (key: JobSortKey) => void
  // Records what happened with a job
  onUpdate: (job: Job) => void
}

export function JobsTable({ jobs, sort, onSort, onUpdate }: JobsTableProps) {
  const columns: Column<Job, JobSortKey | 'update'>[] = [
    {
      key: 'role',
      title: 'משרה',
      width: '22%',
      render: (job) => (
        <>
          <Link
            component={RouterLink}
            to={`/jobs/${job.id}`}
            underline="hover"
            sx={{ fontWeight: 600, color: 'text.primary' }}
          >
            <bdi>{job.role}</bdi>
          </Link>
          <CellNote>
            <JobSummary job={job} />
          </CellNote>
          {job.fit && <CellNote>התאמה: {FIT_LABELS[job.fit]}</CellNote>}
        </>
      ),
    },
    {
      key: 'stage',
      title: 'סטטוס',
      width: '16%',
      render: (job) => (
        <>
          <StageChip job={job} />
          {/* When it was sent has a column of its own */}
          {job.stageDate && job.stageDate !== job.sent?.date && (
            <CellNote>{formatDate(job.stageDate)}</CellNote>
          )}
        </>
      ),
    },
    { key: 'sent', title: 'נשלח', width: '13%', render: renderSent },
    { key: 'through', title: 'דרך מי', width: '13%', render: renderThrough },
    {
      key: 'platform',
      title: 'פלטפורמה',
      width: '10%',
      render: (job) =>
        job.platformName && (
          <Link component={RouterLink} to={`/platforms/${job.platformId}`}>
            <bdi>{job.platformName}</bdi>
          </Link>
        ),
    },
  ]
  // Nothing comes next for closed jobs
  if (!jobs.every(isClosed)) {
    columns.push({
      key: 'next',
      title: 'מה הלאה',
      render: (job) =>
        !isClosed(job) &&
        job.nextTaskDate && (
          <>
            <TaskDateChip date={job.nextTaskDate} />
            <Typography
              variant="body2"
              title={job.nextTaskTitle ?? undefined}
              sx={{
                mt: 0.5,
                // Two lines at most. The job's page has all of it
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              <bdi>{job.nextTaskTitle}</bdi>
            </Typography>
          </>
        ),
    })
  }
  columns.push({
    key: 'update',
    title: 'מה קרה',
    width: '100px',
    unsortable: true,
    render: (job) => <JobUpdateButton job={job} onUpdate={onUpdate} />,
  })

  return (
    <DataTable
      label="משרות"
      items={jobs}
      columns={columns}
      sort={sort}
      onSort={(key) => key !== 'update' && onSort(key)}
      getLink={(job) => `/jobs/${job.id}`}
    />
  )
}

function renderSent({ sent }: Job): ReactNode {
  if (sent === null) return <CellNote>עוד לא</CellNote>
  const ago = formatDaysAgo(sent.date)
  const method = sent.submitMethod && SUBMIT_METHOD_LABELS[sent.submitMethod]
  const parts =
    sent.type === 'cv_sent' ? ['קו"ח', method].filter(Boolean) : [method ?? 'הודעה', 'בלי קו"ח']
  return (
    <>
      {formatDate(sent.date)}
      {ago && <CellNote>{ago}</CellNote>}
      <CellNote>{parts.join(' · ')}</CellNote>
    </>
  )
}

function renderThrough(job: Job): ReactNode {
  const name = getThroughName(job)
  const contactId = job.contactId ?? job.publishedByContactId
  return (
    <>
      {name &&
        (contactId === null ? (
          <bdi>{name}</bdi>
        ) : (
          <Link component={RouterLink} to={`/contacts/${contactId}`}>
            <bdi>{name}</bdi>
          </Link>
        ))}
      {job.viaCompanyName && (
        <CellNote>
          <bdi>{job.viaCompanyName}</bdi>
        </CellNote>
      )}
    </>
  )
}
