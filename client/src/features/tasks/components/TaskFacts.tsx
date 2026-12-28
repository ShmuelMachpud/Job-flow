import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Link as RouterLink } from 'react-router'
import { KindIcon } from '../../../shared/components/KindIcon.tsx'
import { formatPastDate } from '../../../shared/utils/date.ts'
import type { Kind } from '../../../shared/utils/kinds.ts'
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
  const showJob = task.jobId !== null && owner?.type !== 'job'
  const showContact = contactId !== null && owner?.type !== 'contact'

  return (
    <Stack spacing={0.75} sx={{ alignItems: 'flex-start' }}>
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
          detail={task.contactCompanyName ?? task.jobViaCompanyName}
        />
      )}
      {task.doneDate === null &&
        owner?.type !== 'job' &&
        task.lastEventType &&
        task.lastEventDate && (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            עד עכשיו: {EVENT_TYPE_LABELS[task.lastEventType]}, {formatPastDate(task.lastEventDate)}
          </Typography>
        )}
    </Stack>
  )
}

interface TaskLinkLineProps {
  kind: Kind
  to: string
  name: ReactNode
  detail: string | null
}

function TaskLinkLine({ kind, to, name, detail }: TaskLinkLineProps) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, typography: 'body2' }}>
      <KindIcon kind={kind} />
      <span>
        <Link component={RouterLink} to={to}>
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
