import EventIcon from '@mui/icons-material/Event'
import Chip from '@mui/material/Chip'
import { getToday } from '../../../shared/utils/date.ts'
import { formatDueDate } from '../utils/taskDates.ts'

interface TaskDateChipProps {
  date: string
  // Says that the date is a task's, where that is not clear
  withTitle?: boolean
}

// Stands out once the date arrives
export function TaskDateChip({ date, withTitle = false }: TaskDateChipProps) {
  const due = date <= getToday()
  return (
    <Chip
      size="small"
      icon={<EventIcon />}
      color={due ? 'warning' : 'default'}
      variant={due ? 'filled' : 'outlined'}
      label={withTitle ? `משימה: ${formatDueDate(date)}` : formatDueDate(date)}
    />
  )
}
