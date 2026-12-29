import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import Box from '@mui/material/Box'
import LinearProgress from '@mui/material/LinearProgress'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { RowMenu } from '../../../shared/components/RowMenu.tsx'
import type { Goal } from '../types/goals.types.ts'
import { getPercent, isReached } from '../utils/goalHistory.ts'
import { CURRENT_PERIOD_LABELS, GOAL_ACTION_LABELS } from '../utils/goalLabels.ts'
import { GoalHistoryBars } from './GoalHistoryBars.tsx'

interface GoalCardProps {
  goal: Goal
  onShowHistory: () => void
  onEdit: () => void
  onDelete: () => void
}

// How much is done now, and how it went in the last days or weeks
export function GoalCard({ goal, onShowHistory, onEdit, onDelete }: GoalCardProps) {
  const label = GOAL_ACTION_LABELS[goal.action]
  const period = CURRENT_PERIOD_LABELS[goal.period]

  return (
    <Paper
      variant="outlined"
      component="li"
      sx={{ display: 'flex', flexDirection: 'column', p: 2, pt: 1.5 }}
    >
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
        <Box sx={{ flexGrow: 1, minWidth: 0, pt: 0.75 }}>
          <Typography component="h3" sx={{ fontWeight: 600, lineHeight: 1.3 }}>
            {label} {period}
          </Typography>
          {goal.platformName && (
            <Typography variant="body2" noWrap sx={{ color: 'text.secondary' }}>
              <bdi>{goal.platformName}</bdi>
            </Typography>
          )}
        </Box>
        <RowMenu
          name={`היעד ${label}`}
          actions={[
            { label: 'יעדים קודמים', run: onShowHistory },
            { label: 'עריכת היעד', run: onEdit },
            { label: 'מחיקת היעד', run: onDelete },
          ]}
        />
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75, mt: 'auto' }}>
        <Typography component="span" sx={{ fontSize: '2rem', fontWeight: 700, lineHeight: 1.3 }}>
          {goal.done}
        </Typography>
        <Typography component="span" sx={{ color: 'text.secondary' }}>
          מתוך {goal.target}
        </Typography>
        {isReached(goal) && (
          <CheckCircleIcon
            color="primary"
            titleAccess="היעד הושג"
            sx={{ alignSelf: 'center', marginInlineStart: 'auto' }}
          />
        )}
      </Box>
      <LinearProgress
        variant="determinate"
        value={getPercent(goal)}
        aria-label={`${label}: ${goal.done} מתוך ${goal.target} ${period}`}
        sx={{ height: 8, borderRadius: 4, bgcolor: 'divider', mt: 0.5, mb: 2 }}
      />
      <GoalHistoryBars goal={goal} onOpen={onShowHistory} />
    </Paper>
  )
}
