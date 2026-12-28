import Link from '@mui/material/Link'
import { Link as RouterLink } from 'react-router'
import { Detail, DetailList } from '../../../shared/components/DetailList.tsx'
import { formatDate } from '../../../shared/utils/date.ts'
import { SubmissionText } from '../../submissions/components/SubmissionText.tsx'
import { CvLink } from '../../cvs/components/CvLink.tsx'
import type { Job } from '../types/jobs.types.ts'
import { EMPLOYMENT_SCOPE_LABELS, FIT_LABELS, WORK_MODE_LABELS } from '../utils/jobLabels.ts'
import { JobSentText } from './JobSentText.tsx'

export function JobDetails({ job }: { job: Job }) {
  // How it was sent already says it
  const sentAsPlanned =
    job.sent?.type === 'cv_sent' &&
    job.sent.submitMethod === job.submitMethod &&
    job.sent.submitTo === job.submitTo

  return (
    <DetailList>
      <Detail label="נשלח">
        <JobSentText job={job} />
      </Detail>
      <Detail label="הקובץ שנשלח">
        {job.sent?.cvId && <CvLink id={job.sent.cvId} name={job.sent.cvName ?? ''} />}
      </Detail>
      <Detail label="התאמה">{job.fit && FIT_LABELS[job.fit]}</Detail>
      <Detail label="איש קשר">
        {job.contactName && (
          <Link component={RouterLink} to={`/contacts/${job.contactId}`}>
            <bdi>{job.contactName}</bdi>
          </Link>
        )}
      </Detail>
      <Detail label="פלטפורמה">
        {job.platformName && (
          <Link component={RouterLink} to={`/platforms/${job.platformId}`}>
            <bdi>{job.platformName}</bdi>
          </Link>
        )}
      </Detail>
      <Detail label="פרסום">
        {job.publicationId && (
          <Link component={RouterLink} to={`/publications/${job.publicationId}`}>
            לעמוד הפרסום
          </Link>
        )}
      </Detail>
      <Detail label="קישור למשרה">{job.url && <ExternalLink url={job.url} text="לאתר" />}</Detail>
      <Detail label="איך מגישים">
        {job.submitMethod && !sentAsPlanned && <SubmissionText submission={job} />}
      </Detail>
      <Detail label="פורסם על ידי">
        {job.publishedByContactId ? (
          <Link component={RouterLink} to={`/contacts/${job.publishedByContactId}`}>
            <bdi>{job.publishedBy}</bdi>
          </Link>
        ) : (
          job.publishedBy && <bdi>{job.publishedBy}</bdi>
        )}
      </Detail>
      <Detail label="תאריך פרסום">{job.publishedDate && formatDate(job.publishedDate)}</Detail>
      <Detail label="מאיפה עובדים">{job.workMode && WORK_MODE_LABELS[job.workMode]}</Detail>
      <Detail label="היקף">
        {job.employmentScope && EMPLOYMENT_SCOPE_LABELS[job.employmentScope]}
      </Detail>
      <Detail label="רמת ניסיון">{job.experienceLevel && <bdi>{job.experienceLevel}</bdi>}</Detail>
    </DetailList>
  )
}

function ExternalLink({ url, text }: { url: string; text: string }) {
  return (
    <Link href={url} target="_blank" rel="noopener noreferrer">
      {text}
    </Link>
  )
}
