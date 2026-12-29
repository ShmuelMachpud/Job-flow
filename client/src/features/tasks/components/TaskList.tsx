import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import List from '@mui/material/List'
import Paper from '@mui/material/Paper'
import Snackbar from '@mui/material/Snackbar'
import Typography from '@mui/material/Typography'
import { DeleteDialog } from '../../../shared/components/DeleteDialog.tsx'
import { EventFormDialog } from '../../timeline/components/EventFormDialog.tsx'
import type { TimelineEventInput } from '../../timeline/types/timeline.types.ts'
import { useTasks } from '../hooks/useTasks.ts'
import type { Task, TaskLink } from '../types/tasks.types.ts'
import type { TaskGroup } from '../utils/taskDates.ts'
import { getErrorText } from '../utils/taskErrors.ts'
import { getTaskLink } from '../utils/taskLink.ts'
import { TaskFormDialog } from './TaskFormDialog.tsx'
import { TaskItem } from './TaskItem.tsx'

interface TaskListProps {
  groups: TaskGroup[]
  // Each group is a day
  diary?: boolean
  // The job or the contact whose page this is
  owner?: TaskLink
  // Runs after a task that was done is recorded in a timeline
  onEventAdded: () => void
}

// Stays on the page also without tasks, because it says what happened to the last one
export function TaskList({ groups, diary = false, owner, onEventAdded }: TaskListProps) {
  const { edit, remove, complete, reopen } = useTasks()
  const [dialog, setDialog] = useState<{ type: 'edit' | 'delete' | 'done'; task: Task } | null>(
    null,
  )
  const closeDialog = () => setDialog(null)
  const [savingId, setSavingId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  // recorded says whether it is in a timeline too, which reopening the task would not undo
  const [lastDone, setLastDone] = useState<{ task: Task; recorded: boolean } | null>(null)

  const finish = async (task: Task, event: TimelineEventInput | null) => {
    await complete(task.id, event)
    setLastDone({ task, recorded: event !== null })
    if (event) onEventAdded()
  }

  // For a change that has no dialog to show its error in
  const save = async (id: number, run: () => Promise<void>) => {
    setSavingId(id)
    setError(null)
    try {
      await run()
    } catch (err) {
      console.error(err)
      setError(getErrorText(err, 'השמירה נכשלה. אפשר לנסות שוב.'))
    }
    setSavingId(null)
  }

  const undo = (task: Task) => {
    setLastDone(null)
    void save(task.id, () => reopen(task.id))
  }

  const move = ({ id, title, dueTime, messageText, jobId, contactId }: Task, dueDate: string) =>
    void save(id, async () => {
      await edit(id, { title, dueDate, dueTime, messageText, jobId, contactId })
    })

  const toggle = (task: Task) => {
    if (task.doneDate !== null) undo(task)
    // Without a job or a contact there is no timeline to record it in
    else if (getTaskLink(task) === null) void save(task.id, () => finish(task, null))
    else setDialog({ type: 'done', task })
  }

  return (
    <>
      {error && <Alert severity="error">{error}</Alert>}
      {groups.map(({ title, note, tasks, sameDay = false, late = false, emptyText }) => (
        <Box
          key={title + (note ?? '')}
          component="section"
          sx={{
            display: 'grid',
            // As a diary, the day stands beside its tasks. On a phone it is above them
            gridTemplateColumns: {
              xs: 'minmax(0, 1fr)',
              md: diary ? '128px minmax(0, 1fr)' : null,
            },
            columnGap: 2,
            rowGap: 1,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'row', md: diary ? 'column' : 'row' },
              alignItems: { xs: 'baseline', md: diary ? 'flex-start' : 'baseline' },
              columnGap: 1,
              pt: { md: diary ? 1.75 : 0 },
            }}
          >
            <Typography
              component="h3"
              sx={{
                fontWeight: 700,
                ...(diary ? { fontSize: '1.125rem', lineHeight: 1.3 } : { typography: 'body2' }),
                ...(late && { color: 'error.main' }),
              }}
            >
              {title}
              {!diary && ` (${tasks.length})`}
            </Typography>
            {note && (
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {note}
              </Typography>
            )}
          </Box>
          {tasks.length === 0 && (
            <Typography sx={{ color: 'text.secondary', py: { xs: 0, md: 1.75 } }}>
              {emptyText}
            </Typography>
          )}
          {tasks.length > 0 && (
            <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
              <List disablePadding>
                {tasks.map((task, index) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    owner={owner}
                    sameDay={sameDay}
                    divider={index < tasks.length - 1}
                    disabled={savingId === task.id}
                    onToggle={() => toggle(task)}
                    onMove={(date) => move(task, date)}
                    onEdit={() => setDialog({ type: 'edit', task })}
                    onDelete={() => setDialog({ type: 'delete', task })}
                  />
                ))}
              </List>
            </Paper>
          )}
        </Box>
      ))}

      {dialog?.type === 'edit' && (
        <TaskFormDialog
          task={dialog.task}
          owner={owner}
          onSave={(input) => edit(dialog.task.id, input)}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'delete' && (
        <DeleteDialog
          title="מחיקת משימה"
          getErrorText={getErrorText}
          onDelete={() => remove(dialog.task.id)}
          onClose={closeDialog}
        >
          למחוק את <bdi>{dialog.task.title}</bdi>?
        </DeleteDialog>
      )}
      {dialog?.type === 'done' && (
        <EventFormDialog
          title="המשימה בוצעה. להוסיף עדכון לציר הזמן?"
          ownerType={dialog.task.jobId === null ? 'contact' : 'job'}
          event={null}
          initial={{
            type: dialog.task.messageText === null ? '' : 'message_sent',
            note: dialog.task.messageText ?? '',
          }}
          recipient={dialog.task.contactName}
          withConnection={dialog.task.jobContactId !== null}
          extraAction={{ label: 'סיום בלי עדכון', run: () => finish(dialog.task, null) }}
          onSave={(event) => finish(dialog.task, event)}
          onClose={closeDialog}
        />
      )}

      <Snackbar
        open={lastDone !== null}
        autoHideDuration={6000}
        onClose={(_event, reason) => {
          if (reason !== 'clickaway') setLastDone(null)
        }}
        message={lastDone?.recorded ? 'המשימה בוצעה ונוספה לציר הזמן' : 'המשימה בוצעה'}
        action={
          lastDone &&
          !lastDone.recorded && (
            <Button color="inherit" size="small" onClick={() => undo(lastDone.task)}>
              ביטול
            </Button>
          )
        }
        // Above the bottom navigation
        sx={{ bottom: { xs: 88, md: 24 } }}
      />
    </>
  )
}
