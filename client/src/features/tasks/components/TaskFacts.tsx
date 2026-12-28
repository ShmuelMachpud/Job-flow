import Link from '@mui/material/Link'
import { Link as RouterLink } from 'react-router'
import { Fact, FactList } from '../../../shared/components/FactList.tsx'
import { formatPastDate } from '../../../shared/utils/date.ts'
import { EVENT_TYPE_LABELS } from '../../timeline/utils/eventLabels.ts'
import type { Task, TaskLink } from '../types/tasks.types.ts'

interface TaskFactsProps {
  task: Task
  // The job or the contact whose page this is, which is not repeated
  owner?: TaskLink
}

// What the task is about: the job, who it is with and what happened so far
export function TaskFacts({ task, owner }: TaskFactsProps) {
  const contactId = task.contactId ?? task.jobContactId
  const contactCompany = task.contactCompanyName ?? task.jobViaCompanyName

  return (
    <FactList>
      {task.jobId === null && contactId === null && <Fact label="עבור">משימה כללית</Fact>}
      {task.jobId !== null && owner?.type !== 'job' && (
        <Fact label="משרה">
          <Link component={RouterLink} to={`/jobs/${task.jobId}`}>
            <bdi>{task.jobRole}</bdi>
          </Link>
          {task.jobCompanyName && (
            <>
              {' · '}
              <bdi>{task.jobCompanyName}</bdi>
            </>
          )}
        </Fact>
      )}
      {contactId !== null && owner?.type !== 'contact' && (
        <Fact label="מול">
          <Link component={RouterLink} to={`/contacts/${contactId}`}>
            <bdi>{task.contactName}</bdi>
          </Link>
          {contactCompany && (
            <>
              {' · '}
              <bdi>{contactCompany}</bdi>
            </>
          )}
        </Fact>
      )}
      {task.doneDate === null &&
        owner?.type !== 'job' &&
        task.lastEventType &&
        task.lastEventDate && (
          <Fact label="עד עכשיו">
            {EVENT_TYPE_LABELS[task.lastEventType]}, {formatPastDate(task.lastEventDate)}
          </Fact>
        )}
    </FactList>
  )
}
