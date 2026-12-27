import EventIcon from '@mui/icons-material/Event'
import Chip from '@mui/material/Chip'
import { getToday } from '../../../shared/utils/date.ts'
import { formatDueDate } from '../utils/taskDates.ts'

interface TaskDateChipProps {
  date: string
  time?: string | null
  // Says that the date is a task's, where that is not clear
  withTitle?: boolean
}

// Stands out once the date arrives
export function TaskDateChip({ date, time = null, withTitle = false }: TaskDateChipProps) {
  const due = date <= getToday()
  const text = time === null ? formatDueDate(date) : `${formatDueDate(date)}, ${time}`
  return (
    <Chip
      size="small"
      icon={<EventIcon />}
      color={due ? 'warning' : 'default'}
      variant={due ? 'filled' : 'outlined'}
      label={withTitle ? `משימה: ${text}` : text}
    />
  )
}
