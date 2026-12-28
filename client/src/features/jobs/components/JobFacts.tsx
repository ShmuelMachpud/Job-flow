import { Fact, FactList } from '../../../shared/components/FactList.tsx'
import { formatPastDate } from '../../../shared/utils/date.ts'
import { formatDueDate } from '../../tasks/utils/taskDates.ts'
import type { Job } from '../types/jobs.types.ts'
import { isClosed } from '../utils/jobStatus.ts'
import { getThroughName } from '../utils/jobTable.ts'

// The table's columns, for a row that is a link. So it has no links.
export function JobFacts({ job, withThrough }: { job: Job; withThrough: boolean }) {
  const { sent } = job
  const through = [getThroughName(job), job.viaCompanyName].filter((name) => name !== null)

  return (
    <FactList>
      <Fact label="נשלח">
        {sent === null
          ? 'עוד לא'
          : `${formatPastDate(sent.date)}${sent.type === 'cv_sent' ? '' : ', הודעה בלבד'}`}
      </Fact>
      {withThrough && through.length > 0 && (
        <Fact label="דרך מי">
          <bdi>{through.join(' · ')}</bdi>
        </Fact>
      )}
      {job.platformName && (
        <Fact label="פלטפורמה">
          <bdi>{job.platformName}</bdi>
        </Fact>
      )}
      {!isClosed(job) && job.nextTaskDate && (
        <Fact label="מה הלאה">
          {formatDueDate(job.nextTaskDate)}: <bdi>{job.nextTaskTitle}</bdi>
        </Fact>
      )}
    </FactList>
  )
}
