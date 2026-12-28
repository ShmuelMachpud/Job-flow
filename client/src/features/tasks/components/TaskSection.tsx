import { useState, type ReactNode } from 'react'
import CircularProgress from '@mui/material/CircularProgress'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { AddButton } from '../../../shared/components/AddButton.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { useFreshTasks } from '../hooks/useTasks.ts'
import type { TaskLink } from '../types/tasks.types.ts'
import { groupOpenTasks } from '../utils/taskDates.ts'
import { getErrorText } from '../utils/taskErrors.ts'
import { belongsTo } from '../utils/taskLink.ts'
import { TaskFormDialog } from './TaskFormDialog.tsx'
import { TaskList } from './TaskList.tsx'

interface TaskSectionProps {
  title: ReactNode
  owner: TaskLink
  onEventAdded: () => void
}

// The open tasks of a job or a contact, on its page
export function TaskSection({ title, owner, onEventAdded }: TaskSectionProps) {
  const { state, retry, add } = useFreshTasks()
  const [adding, setAdding] = useState(false)

  const tasks = state.status === 'ready' ? state.items : []
  const groups = groupOpenTasks(tasks.filter((task) => belongsTo(task, owner)))

  return (
    <Stack component="section" spacing={2}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h2">{title}</Typography>
        {state.status === 'ready' && <AddButton label="משימה" onClick={() => setAdding(true)} />}
      </Stack>

      {state.status === 'loading' && (
        <CircularProgress aria-label="טוען" sx={{ alignSelf: 'center' }} />
      )}
      {state.status === 'error' && (
        <LoadError
          text={getErrorText(state.error, 'לא הצלחנו לטעון את המשימות.')}
          onRetry={retry}
        />
      )}
      {state.status === 'ready' && (
        <>
          {groups.length === 0 && (
            <Typography sx={{ color: 'text.secondary' }}>אין משימות פתוחות.</Typography>
          )}
          <TaskList groups={groups} owner={owner} onEventAdded={onEventAdded} />
        </>
      )}

      {adding && (
        <TaskFormDialog task={null} owner={owner} onSave={add} onClose={() => setAdding(false)} />
      )}
    </Stack>
  )
}
