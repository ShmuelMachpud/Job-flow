import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import type { Goal } from '../types/goals.types.ts'
import { GOAL_ACTION_LABELS } from '../utils/goalLabels.ts'
import {
  describeHistory,
  formatPeriod,
  formatShortPeriod,
  getPercent,
  isReached,
} from '../utils/goalHistory.ts'

const SHOWN_PERIODS = 7

interface GoalHistoryBarsProps {
  goal: Goal
  // Shows all of the history
  onOpen: () => void
}

// The last days or weeks of a goal. A full bar is a target that was reached
export function GoalHistoryBars({ goal, onOpen }: GoalHistoryBarsProps) {
  const { period } = goal
  const shown = goal.history.slice(0, SHOWN_PERIODS)

  if (shown.length === 0) {
    return (
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {period === 'day'
          ? 'ממחר יופיעו כאן הימים הקודמים'
          : 'משבוע הבא יופיעו כאן השבועות הקודמים'}
      </Typography>
    )
  }

  const summary = describeHistory(period, shown)
  return (
    <ButtonBase
      onClick={onOpen}
      aria-label={`יעדים קודמים, ${GOAL_ACTION_LABELS[goal.action]}: ${summary}`}
      sx={{ display: 'block', width: '100%', textAlign: 'start', borderRadius: 1 }}
    >
      <Box sx={{ display: 'flex', gap: 0.75 }}>
        {/* The time goes in the direction of reading */}
        {shown.toReversed().map((past) => (
          <Tooltip
            key={past.startDate}
            title={`${formatPeriod(period, past.startDate)}: ${past.done} מתוך ${past.target}`}
          >
            <Box sx={{ width: 32 }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  height: 32,
                  borderRadius: 1,
                  overflow: 'hidden',
                  bgcolor: 'divider',
                }}
              >
                <Box
                  sx={{
                    width: '100%',
                    height: `${getPercent(past)}%`,
                    bgcolor: 'primary.main',
                    opacity: isReached(past) ? 1 : 0.5,
                  }}
                />
              </Box>
              <Typography
                variant="caption"
                component="div"
                sx={{ textAlign: 'center', color: 'text.secondary' }}
              >
                {formatShortPeriod(period, past.startDate)}
              </Typography>
            </Box>
          </Tooltip>
        ))}
      </Box>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {summary}
      </Typography>
    </ButtonBase>
  )
}
