import { useState } from 'react'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { FormDialog } from '../../../shared/components/FormDialog.tsx'
import { getToday } from '../../../shared/utils/date.ts'
import type { Task, TaskInput, TaskLink } from '../types/tasks.types.ts'
import { getErrorText } from '../utils/taskErrors.ts'
import { getTaskLink } from '../utils/taskLink.ts'
import { TaskLinkField } from './TaskLinkField.tsx'

interface TaskFormDialogProps {
  // The task to edit, or null to add a new one
  task: Task | null
  // The job or the contact whose page this is. A new task belongs to it, and the form does not ask.
  owner?: TaskLink
  onSave: (input: TaskInput) => Promise<unknown>
  onClose: () => void
}

export function TaskFormDialog({ task, owner, onSave, onClose }: TaskFormDialogProps) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [dueDate, setDueDate] = useState(task?.dueDate ?? getToday())
  const [dueTime, setDueTime] = useState(task?.dueTime ?? '')
  const [messageText, setMessageText] = useState(task?.messageText ?? '')
  const [link, setLink] = useState(() => (task ? getTaskLink(task) : (owner ?? null)))

  const handleSubmit = async () => {
    await onSave({
      title: title.trim(),
      dueDate,
      dueTime: dueTime || null,
      messageText: messageText.trim() || null,
      jobId: link?.type === 'job' ? link.id : null,
      contactId: link?.type === 'contact' ? link.id : null,
    })
    return true
  }

  return (
    <FormDialog
      title={task ? 'עריכת משימה' : 'משימה חדשה'}
      canSave={title.trim() !== '' && dueDate !== ''}
      getErrorText={getErrorText}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <TextField
        label="מה לעשות"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        required
        autoFocus
        slotProps={{ htmlInput: { dir: 'auto', maxLength: 200 } }}
      />
      <Stack direction="row" spacing={2}>
        <TextField
          label="מתי"
          type="date"
          value={dueDate}
          onChange={(event) => setDueDate(event.target.value)}
          required
          sx={{ flex: 3 }}
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: '2999-12-31' } }}
        />
        <TextField
          label="שעה (לא חובה)"
          type="time"
          value={dueTime}
          onChange={(event) => setDueTime(event.target.value)}
          sx={{ flex: 2 }}
          slotProps={{ inputLabel: { shrink: true } }}
        />
      </Stack>
      {!owner && <TaskLinkField value={link} onChange={setLink} />}
      <TextField
        label="נוסח הודעה"
        value={messageText}
        onChange={(event) => setMessageText(event.target.value)}
        helperText="אם צריך לשלוח הודעה, היא תחכה כאן מוכנה להעתקה"
        multiline
        minRows={3}
        maxRows={8}
        slotProps={{ htmlInput: { dir: 'auto', maxLength: 2000 } }}
      />
    </FormDialog>
  )
}
