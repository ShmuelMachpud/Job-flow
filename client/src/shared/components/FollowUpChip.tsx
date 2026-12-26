import EventIcon from '@mui/icons-material/Event'
import Chip from '@mui/material/Chip'
import { formatDate, getToday } from '../utils/date.ts'

// Stands out once the date arrives
export function FollowUpChip({ date }: { date: string }) {
  const today = getToday()
  const due = date <= today
  return (
    <Chip
      size="small"
      icon={<EventIcon />}
      color={due ? 'warning' : 'default'}
      variant={due ? 'filled' : 'outlined'}
      label={date === today ? 'לחזור היום' : `לחזור ב-${formatDate(date)}`}
    />
  )
}
