import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import { Link as RouterLink } from 'react-router'
import { formatDate, formatDaysAgo } from '../../../shared/utils/date.ts'
import { KINDS, type Kind } from '../../../shared/utils/kinds.ts'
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
  const showJob = task.jobId !== null && owner?.type !== 'job'
  const showContact = contactId !== null && owner?.type !== 'contact'

  return (
    <>
      {showJob && (
        <TaskLinkLine
          kind="job"
          to={`/jobs/${task.jobId}`}
          name={task.jobRole}
          detail={task.jobCompanyName}
        />
      )}
      {showContact && (
        <TaskLinkLine
          kind="contact"
          to={`/contacts/${contactId}`}
          name={task.contactName}
          // Not again when the contact works where the job is
          detail={showJob && contactCompany === task.jobCompanyName ? null : contactCompany}
        />
      )}
      {task.doneDate === null &&
        owner?.type !== 'job' &&
        task.lastEventType &&
        task.lastEventDate && (
          <span>
            {EVENT_TYPE_LABELS[task.lastEventType]},{' '}
            {formatDaysAgo(task.lastEventDate) ?? formatDate(task.lastEventDate)}
          </span>
        )}
    </>
  )
}

interface TaskLinkLineProps {
  kind: Kind
  to: string
  name: ReactNode
  detail: string | null
}

function TaskLinkLine({ kind, to, name, detail }: TaskLinkLineProps) {
  const { Icon, color } = KINDS[kind]

  return (
    <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
      <Icon aria-hidden sx={{ fontSize: 16, color }} />
      <span>
        <Link component={RouterLink} to={to} underline="hover" sx={{ color: 'text.primary' }}>
          <bdi>{name}</bdi>
        </Link>
        {detail && (
          <>
            {' · '}
            <bdi>{detail}</bdi>
          </>
        )}
      </span>
    </Box>
  )
}
