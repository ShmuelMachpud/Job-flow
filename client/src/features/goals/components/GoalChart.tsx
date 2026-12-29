import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { getLastPeriods, type GoalGroup } from '../utils/goalGroups.ts'
import { formatPeriod, formatShortPeriod } from '../utils/goalHistory.ts'

const SHOWN_PERIODS = 7
const BAR_HEIGHT = 56

interface GoalChartProps {
  group: GoalGroup
  // Shows all of the history
  onOpen: () => void
}

// The last days or weeks with the current one. A full bar is a target that was reached
export function GoalChart({ group, onOpen }: GoalChartProps) {
  const { period, current, history } = group
  const periods = getLastPeriods(period, SHOWN_PERIODS)

  return (
    <ButtonBase
      onClick={onOpen}
      aria-label="יעדים קודמים"
      sx={{ gap: 1, p: 1, m: -1, borderRadius: 1 }}
    >
      {periods.map((startDate, index) => {
        const isCurrent = index === periods.length - 1
        const shown = isCurrent ? current : history.find((past) => past.startDate === startDate)
        return (
          <Tooltip
            key={startDate}
            title={`${formatPeriod(period, startDate)}: ${
              shown ? `${shown.done} מתוך ${shown.target}` : 'עוד לא היה יעד'
            }`}
          >
            <Box sx={{ minWidth: period === 'day' ? 24 : 34 }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  width: 12,
                  height: BAR_HEIGHT,
                  mx: 'auto',
                  borderRadius: 3,
                  overflow: 'hidden',
                  bgcolor: `color-mix(in srgb, var(--mui-palette-primary-main) ${shown ? 14 : 6}%, transparent)`,
                }}
              >
                {shown && shown.percent > 0 && (
                  <Box
                    sx={{
                      width: '100%',
                      height: `${shown.percent}%`,
                      borderRadius: 3,
                      bgcolor: 'primary.main',
                    }}
                  />
                )}
              </Box>
              <Typography
                variant="caption"
                component="div"
                sx={{
                  mt: 0.5,
                  textAlign: 'center',
                  ...(isCurrent ? { fontWeight: 700 } : { color: 'text.secondary' }),
                }}
              >
                {formatShortPeriod(period, startDate)}
              </Typography>
            </Box>
          </Tooltip>
        )
      })}
    </ButtonBase>
  )
}
