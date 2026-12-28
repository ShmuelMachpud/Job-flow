import { formatPastDate } from '../../../shared/utils/date.ts'
import { SubmissionText } from '../../submissions/components/SubmissionText.tsx'
import type { Job } from '../types/jobs.types.ts'

interface JobSentTextProps {
  job: Job
}

// What was sent for the job, when and how
export function JobSentText({ job: { sent } }: JobSentTextProps) {
  if (sent === null) return 'עוד לא נשלחו קו"ח'

  return (
    <>
      {sent.type === 'cv_sent' ? 'קו"ח' : 'הודעה, עוד בלי קו"ח'}, {formatPastDate(sent.date)}
      {sent.submitMethod && (
        <>
          {' · '}
          <SubmissionText submission={sent} />
        </>
      )}
    </>
  )
}
