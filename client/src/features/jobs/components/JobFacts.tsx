import { Fragment } from 'react'
import { Fact, FactList } from '../../../shared/components/FactList.tsx'
import { formatPastDate } from '../../../shared/utils/date.ts'
import { SubmissionText } from '../../submissions/components/SubmissionText.tsx'
import { formatDueDate } from '../../tasks/utils/taskDates.ts'
import { JOB_STAGE_LABELS } from '../../timeline/utils/eventLabels.ts'
import type { Job } from '../types/jobs.types.ts'
import { isClosed } from '../utils/jobStatus.ts'
import { JobSentText } from './JobSentText.tsx'

// What was sent and when, through whom, and what is next. For a row that is a link, so it has no links
export function JobFacts({ job }: { job: Job }) {
  const closed = isClosed(job)
  const through = [job.contactName ?? job.publishedBy, job.viaCompanyName, job.platformName].filter(
    (name) => name !== null,
  )
  // The stages of sending are already in the first line
  const laterStage = job.stage === 'cv_sent' || job.stage === 'message_sent' ? null : job.stage

  return (
    <FactList>
      <Fact label="נשלח">
        <JobSentText job={job} withLinks={false} />
      </Fact>
      {!closed && job.sent?.type !== 'cv_sent' && job.submitMethod && (
        <Fact label="הגשה">
          <SubmissionText submission={job} withLinks={false} />
        </Fact>
      )}
      {through.length > 0 && (
        <Fact label="דרך">
          {through.map((name, index) => (
            <Fragment key={index}>
              {index > 0 && ' · '}
              <bdi>{name}</bdi>
            </Fragment>
          ))}
        </Fact>
      )}
      {laterStage && job.stageDate && (
        <Fact label="מצב">
          {JOB_STAGE_LABELS[laterStage]}, {formatPastDate(job.stageDate)}
        </Fact>
      )}
      {!closed && job.nextTaskDate && (
        <Fact label="משימה">
          <bdi>{job.nextTaskTitle}</bdi> · {formatDueDate(job.nextTaskDate)}
        </Fact>
      )}
    </FactList>
  )
}
