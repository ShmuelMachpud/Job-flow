import Chip from '@mui/material/Chip'
import { formatDate, getToday } from '../../../shared/utils/date.ts'

// Stands out once the date arrives
export function FollowUpChip({ date }: { date: string }) {
  const today = getToday()
  return (
    <Chip
      size="small"
      color={date <= today ? 'warning' : 'default'}
      label={date === today ? 'לחזור היום' : `לחזור ב-${formatDate(date)}`}
    />
  )
}
