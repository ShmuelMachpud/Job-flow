import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import Box from '@mui/material/Box'
import LinearProgress from '@mui/material/LinearProgress'
import Typography from '@mui/material/Typography'
import { RowMenu } from '../../../shared/components/RowMenu.tsx'
import type { Goal } from '../types/goals.types.ts'
import { CURRENT_PERIOD_LABELS, GOAL_ACTION_LABELS } from '../utils/goalLabels.ts'

interface GoalCardProps {
  goal: Goal
  onEdit: () => void
  onDelete: () => void
}

// Low, so that the tasks below the goals are in view too
export function GoalCard({ goal, onEdit, onDelete }: GoalCardProps) {
  const label = GOAL_ACTION_LABELS[goal.action]
  const period = CURRENT_PERIOD_LABELS[goal.period]
  const reached = goal.done >= goal.target

  return (
    <Box component="li" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 0.5 }}>
          <Typography component="span" sx={{ fontWeight: 600 }}>
            {label} {period}
          </Typography>
          {goal.platformName && (
            <Typography component="span" variant="body2" noWrap sx={{ color: 'text.secondary' }}>
              <bdi>{goal.platformName}</bdi>
            </Typography>
          )}
          <Typography
            component="span"
            sx={{ marginInlineStart: 'auto', fontWeight: 700, whiteSpace: 'nowrap' }}
          >
            {goal.done} מתוך {goal.target}
          </Typography>
          {reached && (
            <CheckCircleIcon
              color="primary"
              fontSize="small"
              titleAccess="היעד הושג"
              sx={{ alignSelf: 'center' }}
            />
          )}
        </Box>
        <LinearProgress
          variant="determinate"
          value={Math.min(100, (goal.done / goal.target) * 100)}
          aria-label={`${label}: ${goal.done} מתוך ${goal.target} ${period}`}
          sx={{ height: 6, borderRadius: 3, bgcolor: 'divider' }}
        />
      </Box>
      <RowMenu
        name={`היעד ${label}`}
        actions={[
          { label: 'עריכת היעד', run: onEdit },
          { label: 'מחיקת היעד', run: onDelete },
        ]}
      />
    </Box>
  )
}
