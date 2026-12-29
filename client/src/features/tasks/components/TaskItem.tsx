import Box from '@mui/material/Box'
import Checkbox from '@mui/material/Checkbox'
import ListItem from '@mui/material/ListItem'
import Typography from '@mui/material/Typography'
import { RowMenu } from '../../../shared/components/RowMenu.tsx'
import { formatDate } from '../../../shared/utils/date.ts'
import type { Task, TaskLink } from '../types/tasks.types.ts'
import { getMoveOptions } from '../utils/taskDates.ts'
import { TaskDateChip } from './TaskDateChip.tsx'
import { TaskFacts } from './TaskFacts.tsx'
import { TaskMessage } from './TaskMessage.tsx'

interface TaskItemProps {
  task: Task
  // The job or the contact whose page this is
  owner?: TaskLink
  // The date is already in the title above the task
  sameDay: boolean
  divider: boolean
  disabled: boolean
  // Marks the task as done, or opens it again
  onToggle: () => void
  // Changes only the date
  onMove: (date: string) => void
  onEdit: () => void
  onDelete: () => void
}

export function TaskItem({
  task,
  owner,
  sameDay,
  divider,
  disabled,
  onToggle,
  onMove,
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
      <Box
        sx={{
          flexGrow: 1,
          minWidth: 0,
          pt: 1,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          columnGap: 2,
          rowGap: 0.5,
          overflowWrap: 'anywhere',
        }}
      >
        {/* The message's buttons are beside it, or below it when there is no room */}
        <Box sx={{ flex: '1 1 280px', minWidth: 0 }}>
          <Typography
            sx={{
              fontWeight: 600,
              lineHeight: 1.4,
              ...(done && { color: 'text.secondary', textDecoration: 'line-through' }),
            }}
          >
            <bdi>{task.title}</bdi>
          </Typography>
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              columnGap: 2,
              rowGap: 0.25,
              mt: 0.5,
              typography: 'body2',
              color: 'text.secondary',
            }}
          >
            {task.doneDate !== null ? (
              <span>בוצעה ב-{formatDate(task.doneDate)}</span>
            ) : sameDay ? (
              task.dueTime && (
                <Box component="span" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  {task.dueTime}
                </Box>
              )
            ) : (
              <TaskDateChip date={task.dueDate} time={task.dueTime} />
            )}
            <TaskFacts task={task} owner={owner} />
          </Box>
        </Box>
        {task.messageText !== null && !done && <TaskMessage text={task.messageText} />}
      </Box>
      <RowMenu
        name={task.title}
        actions={[
          ...(done
            ? []
            : getMoveOptions(task).map(({ label, date }) => ({ label, run: () => onMove(date) }))),
          { label: 'עריכה', run: onEdit },
          { label: 'מחיקה', run: onDelete },
        ]}
      />
    </ListItem>
  )
}
