import { useState } from 'react'
import ChecklistIcon from '@mui/icons-material/Checklist'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import { AddButton } from '../../../shared/components/AddButton.tsx'
import { EmptyState } from '../../../shared/components/EmptyState.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { Page } from '../../../shared/components/Page.tsx'
import { formatDayAndMonth, formatDayName, getToday } from '../../../shared/utils/date.ts'
import { GoalsSection } from '../../goals/components/GoalsSection.tsx'
import { useGoals } from '../../goals/hooks/useGoals.ts'
import { useFreshTasks } from '../hooks/useTasks.ts'
import { groupTasksByDay, isOfClosedJob } from '../utils/taskDates.ts'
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
  const shownTasks = tasks.filter((task) => !isOfClosedJob(task))
  const hasOpenTasks = shownTasks.some((task) => task.doneDate === null)
  const closedJobTasks = tasks.filter((task) => task.doneDate === null && isOfClosedJob(task))
  const closedJobGroup = { title: 'משרות סגורות', tasks: closedJobTasks }
  // The last one done first
  const doneTasks = tasks
    .filter((task) => task.doneDate !== null)
    .toSorted((a, b) => b.doneDate!.localeCompare(a.doneDate!) || b.id - a.id)
  const doneGroup = { title: 'בוצעו', tasks: doneTasks }

  // A CV or a message that was just recorded moves the goals too
  const refreshGoals = () => void goals.refresh()

  const addButton = <AddButton label="משימה חדשה" onClick={() => setAdding(true)} />

  return (
    <Page
      kind="task"
      title="משימות"
      subtitle={`${formatDayName(getToday())}, ${formatDayAndMonth(getToday())}`}
      subtitleOnPhone={false}
      actions={hasOpenTasks && addButton}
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
          {!hasOpenTasks && (
            <EmptyState
              icon={<ChecklistIcon />}
              title="אין משימות פתוחות"
              text="אפשר לרשום מה לעשות ומתי, ולהכין מראש נוסח של הודעה."
              action={addButton}
            />
          )}
          <TaskList
            diary
            groups={[
              ...(hasOpenTasks ? groupTasksByDay(shownTasks) : []),
              ...(showOfClosed && closedJobTasks.length > 0 ? [closedJobGroup] : []),
              ...(showDone && doneTasks.length > 0 ? [doneGroup] : []),
            ]}
            onEventAdded={refreshGoals}
          />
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
