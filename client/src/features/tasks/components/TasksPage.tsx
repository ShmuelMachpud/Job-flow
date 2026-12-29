import { useState } from 'react'
import ChecklistIcon from '@mui/icons-material/Checklist'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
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
  const dueGroups = openGroups.filter((group) => group.due)
  const laterGroups = openGroups.filter((group) => !group.due)
  const closedJobTasks = tasks.filter((task) => task.doneDate === null && isOfClosedJob(task))
  const closedJobGroup = { title: 'של משרות סגורות', tasks: closedJobTasks }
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
          {/* What to do now beside what comes later. On a phone it is first */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'minmax(0, 1fr)',
                md: openGroups.length > 0 ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)',
              },
              alignItems: 'start',
              gap: 3,
            }}
          >
            <Stack component="section" spacing={2}>
              {openGroups.length > 0 && <Typography variant="h2">לעשות עכשיו</Typography>}
              {openGroups.length > 0 && dueGroups.length === 0 && (
                <Paper
                  variant="outlined"
                  sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2 }}
                >
                  <CheckCircleIcon color="primary" />
                  <Typography>אין משימות להיום</Typography>
                </Paper>
              )}
              <TaskList groups={dueGroups} onEventAdded={refreshGoals} />
            </Stack>
            <Stack component="section" spacing={2}>
              {laterGroups.length > 0 && <Typography variant="h2">בהמשך</Typography>}
              <TaskList groups={laterGroups} onEventAdded={refreshGoals} />
            </Stack>
          </Box>
          <TaskList
            groups={[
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
