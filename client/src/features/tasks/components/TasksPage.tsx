import { useState } from 'react'
import ChecklistIcon from '@mui/icons-material/Checklist'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Stack from '@mui/material/Stack'
import { AddButton } from '../../../shared/components/AddButton.tsx'
import { EmptyState } from '../../../shared/components/EmptyState.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { Page } from '../../../shared/components/Page.tsx'
import { GoalsSection } from '../../goals/components/GoalsSection.tsx'
import { useGoals } from '../../goals/hooks/useGoals.ts'
import { useFreshTasks } from '../hooks/useTasks.ts'
import { groupOpenTasks, isOfClosedJob } from '../utils/taskDates.ts'
import { getErrorText } from '../utils/taskErrors.ts'
import { TaskFormDialog } from './TaskFormDialog.tsx'
import { TaskList } from './TaskList.tsx'

export function TasksPage() {
  const { state, retry, add } = useFreshTasks()
  const goals = useGoals()
  const [adding, setAdding] = useState(false)
  const [showDone, setShowDone] = useState(false)
  const [showOfClosed, setShowOfClosed] = useState(false)

  const tasks = state.status === 'ready' ? state.items : []
  const openGroups = groupOpenTasks(tasks.filter((task) => !isOfClosedJob(task)))
  const closedJobTasks = tasks.filter((task) => task.doneDate === null && isOfClosedJob(task))
  const closedJobGroup = { title: 'של משרות סגורות', tasks: closedJobTasks }
  // The last one done first
  const doneTasks = tasks
    .filter((task) => task.doneDate !== null)
    .toSorted((a, b) => b.doneDate!.localeCompare(a.doneDate!) || b.id - a.id)
  const doneGroup = { title: 'בוצעו', tasks: doneTasks }

  const addButton = <AddButton label="משימה חדשה" onClick={() => setAdding(true)} />

  return (
    <Page
      kind="task"
      title="משימות"
      subtitle="היעדים שלך, ומה לעשות היום ובהמשך"
      subtitleOnPhone={false}
      actions={openGroups.length > 0 && addButton}
    >
      <GoalsSection goals={goals} />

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
          {openGroups.length === 0 && (
            <EmptyState
              icon={<ChecklistIcon />}
              title="אין משימות פתוחות"
              text="אפשר לרשום מה לעשות ומתי, ולהכין מראש נוסח של הודעה."
              action={addButton}
            />
          )}
          <Stack spacing={3}>
            <TaskList
              groups={[
                ...openGroups,
                ...(showOfClosed && closedJobTasks.length > 0 ? [closedJobGroup] : []),
                ...(showDone && doneTasks.length > 0 ? [doneGroup] : []),
              ]}
              // A CV or a message that was just recorded moves the goals too
              onEventAdded={() => void goals.refresh()}
            />
          </Stack>
          {closedJobTasks.length > 0 && (
            <Button
              onClick={() => setShowOfClosed(!showOfClosed)}
              aria-expanded={showOfClosed}
              sx={{ alignSelf: 'flex-start' }}
            >
              {showOfClosed
                ? 'הסתרת המשימות של משרות סגורות'
                : `משימות פתוחות של משרות סגורות (${closedJobTasks.length})`}
            </Button>
          )}
          {doneTasks.length > 0 && (
            <Button
              onClick={() => setShowDone(!showDone)}
              aria-expanded={showDone}
              sx={{ alignSelf: 'flex-start' }}
            >
              {showDone ? 'הסתרת המשימות שבוצעו' : `משימות שבוצעו (${doneTasks.length})`}
            </Button>
          )}
        </>
      )}

      {adding && <TaskFormDialog task={null} onSave={add} onClose={() => setAdding(false)} />}
    </Page>
  )
}
