import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import LinearProgress from '@mui/material/LinearProgress'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { RowActions } from '../../../shared/components/RowActions.tsx'
import type { Goal } from '../types/goals.types.ts'
import { CURRENT_PERIOD_LABELS, GOAL_ACTION_LABELS } from '../utils/goalLabels.ts'

interface GoalCardProps {
  goal: Goal
  onEdit: () => void
  onDelete: () => void
}

export function GoalCard({ goal, onEdit, onDelete }: GoalCardProps) {
  const label = GOAL_ACTION_LABELS[goal.action]
  const progress = `${goal.done} מתוך ${goal.target} ${CURRENT_PERIOD_LABELS[goal.period]}`
  const reached = goal.done >= goal.target

  return (
    <Paper variant="outlined" component="li" sx={{ p: 2 }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 1 }}>
        <div>
          <Typography sx={{ fontWeight: 600 }}>{label}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', overflowWrap: 'anywhere' }}>
            <bdi>{goal.platformName ?? 'כל הפלטפורמות'}</bdi>
          </Typography>
        </div>
        <RowActions name={`היעד ${label}`} onEdit={onEdit} onDelete={onDelete} />
      </Stack>
      <Stack direction="row" sx={{ alignItems: 'center', gap: 0.75, mt: 1.5, mb: 0.75 }}>
        <Typography sx={{ fontWeight: 700 }}>{progress}</Typography>
        {reached && <CheckCircleIcon color="primary" fontSize="small" titleAccess="היעד הושג" />}
      </Stack>
      <LinearProgress
        variant="determinate"
        value={Math.min(100, (goal.done / goal.target) * 100)}
        aria-label={`${label}: ${progress}`}
        sx={{ height: 8, borderRadius: 4, bgcolor: 'divider' }}
      />
    </Paper>
  )
}
