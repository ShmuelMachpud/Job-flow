import Box from '@mui/material/Box'
import Checkbox from '@mui/material/Checkbox'
import ListItem from '@mui/material/ListItem'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { RowActions } from '../../../shared/components/RowActions.tsx'
import { formatDate } from '../../../shared/utils/date.ts'
import type { Task, TaskLink } from '../types/tasks.types.ts'
import { TaskDateChip } from './TaskDateChip.tsx'
import { TaskFacts } from './TaskFacts.tsx'
import { TaskMessage } from './TaskMessage.tsx'

interface TaskItemProps {
  task: Task
  // The job or the contact whose page this is
  owner?: TaskLink
  divider: boolean
  disabled: boolean
  // Marks the task as done, or opens it again
  onToggle: () => void
  onEdit: () => void
  onDelete: () => void
}

export function TaskItem({
  task,
  owner,
  divider,
  disabled,
  onToggle,
  onEdit,
  onDelete,
}: TaskItemProps) {
  const done = task.doneDate !== null

  return (
    <ListItem divider={divider} sx={{ alignItems: 'flex-start', gap: 0.5, px: 1, py: 1.5 }}>
      <Checkbox
        checked={done}
        disabled={disabled}
        onChange={onToggle}
        slotProps={{ input: { 'aria-label': `בוצע: ${task.title}` } }}
      />
      <Box sx={{ flexGrow: 1, minWidth: 0, pt: 1, overflowWrap: 'anywhere' }}>
        <Typography
          sx={{
            fontWeight: 600,
            ...(done && { color: 'text.secondary', textDecoration: 'line-through' }),
          }}
        >
          <bdi>{task.title}</bdi>
        </Typography>
        <Stack direction="row" sx={{ flexWrap: 'wrap', alignItems: 'center', my: 0.75 }}>
          {task.doneDate === null ? (
            <TaskDateChip date={task.dueDate} time={task.dueTime} />
          ) : (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              בוצעה ב-{formatDate(task.doneDate)}
            </Typography>
          )}
        </Stack>
        <TaskFacts task={task} owner={owner} />
        {task.messageText !== null && !done && <TaskMessage text={task.messageText} />}
      </Box>
      <RowActions name={task.title} onEdit={onEdit} onDelete={onDelete} />
    </ListItem>
  )
}
