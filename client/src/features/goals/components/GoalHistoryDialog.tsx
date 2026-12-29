import { useState } from 'react'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import LinearProgress from '@mui/material/LinearProgress'
import Typography from '@mui/material/Typography'
import { useCloseOnBack } from '../../../shared/hooks/useCloseOnBack.ts'
import type { Goal } from '../types/goals.types.ts'
import { describeHistory, formatPeriod, getPercent, isReached } from '../utils/goalHistory.ts'
import { GOAL_ACTION_LABELS } from '../utils/goalLabels.ts'

interface GoalHistoryDialogProps {
  goals: Goal[]
  // The one to show first
  goalId: number
  onClose: () => void
}

// What the target was in each past day or week, and how much was done
export function GoalHistoryDialog({ goals, goalId, onClose }: GoalHistoryDialogProps) {
  const [shownId, setShownId] = useState(goalId)
  const goal = goals.find(({ id }) => id === shownId)
  useCloseOnBack(onClose)

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>יעדים קודמים</DialogTitle>
      <DialogContent>
        {goals.length > 1 && (
          <Box
            role="group"
            aria-label="איזה יעד להציג"
            sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}
          >
            {goals.map(({ id, action, period, platformName }) => (
              <Chip
                key={id}
                label={[
                  `${GOAL_ACTION_LABELS[action]} ${period === 'day' ? 'ביום' : 'בשבוע'}`,
                  platformName,
                ]
                  .filter(Boolean)
                  .join(' · ')}
                color={id === shownId ? 'primary' : 'default'}
                variant={id === shownId ? 'filled' : 'outlined'}
                aria-pressed={id === shownId}
                onClick={() => setShownId(id)}
              />
            ))}
          </Box>
        )}

        {goal && goal.history.length === 0 && (
          <Typography sx={{ color: 'text.secondary' }}>
            {goal.period === 'day'
              ? 'היעד התחיל היום. ממחר יופיעו כאן הימים הקודמים.'
              : 'היעד התחיל השבוע. משבוע הבא יופיעו כאן השבועות הקודמים.'}
          </Typography>
        )}

        {goal && goal.history.length > 0 && (
          <>
            <Typography sx={{ fontWeight: 600 }}>
              {describeHistory(goal.period, goal.history)}
            </Typography>
            <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
              {goal.history.map((past) => (
                <Box
                  key={past.startDate}
                  component="li"
                  sx={{ py: 1.25, '& + &': { borderTop: 1, borderColor: 'divider' } }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
                    <Typography variant="body2" sx={{ flexGrow: 1 }}>
                      {formatPeriod(goal.period, past.startDate)}
                    </Typography>
                    {isReached(past) && (
                      <CheckCircleIcon color="primary" fontSize="small" titleAccess="היעד הושג" />
                    )}
                    <Typography variant="body2" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                      {past.done} מתוך {past.target}
                    </Typography>
                  </Box>
                  <LinearProgress
                    aria-hidden
                    variant="determinate"
                    value={getPercent(past)}
                    sx={{ height: 6, borderRadius: 3, bgcolor: 'divider' }}
                  />
                </Box>
              ))}
            </Box>
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>סגירה</Button>
      </DialogActions>
    </Dialog>
  )
}
