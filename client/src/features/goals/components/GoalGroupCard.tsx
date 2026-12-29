import Box from '@mui/material/Box'
import LinearProgress from '@mui/material/LinearProgress'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import { RowMenu } from '../../../shared/components/RowMenu.tsx'
import type { Goal } from '../types/goals.types.ts'
import { getPercent, type GoalGroup } from '../utils/goalGroups.ts'
import {
  CURRENT_PERIOD_LABELS,
  GOAL_ACTION_LABELS,
  PREVIOUS_PERIOD_LABELS,
} from '../utils/goalLabels.ts'
import { GoalChart } from './GoalChart.tsx'
import { GoalRing } from './GoalRing.tsx'

interface GoalGroupCardProps {
  group: GoalGroup
  onShowHistory: () => void
  onEdit: (goal: Goal) => void
  onDelete: (goal: Goal) => void
}

// One thing to do: how much of it is done on all the platforms, and on each one
export function GoalGroupCard({ group, onShowHistory, onEdit, onDelete }: GoalGroupCardProps) {
  const { action, period, goals, current } = group
  const label = `${GOAL_ACTION_LABELS[action]} ${CURRENT_PERIOD_LABELS[period]}`
  const single = goals.length === 1 ? goals[0] : null
  const previous = group.history.at(0)
  const left = goals.reduce((sum, { done, target }) => sum + Math.max(0, target - done), 0)

  const renderMenu = (goal: Goal) => (
    <RowMenu
      name={['היעד', GOAL_ACTION_LABELS[action], goal.platformName].filter(Boolean).join(' ')}
      actions={[
        { label: 'עריכת היעד', run: () => onEdit(goal) },
        { label: 'מחיקת היעד', run: () => onDelete(goal) },
      ]}
    />
  )

  return (
    <Box
      component="li"
      sx={[
        {
          // Several platforms take the whole width. Others share it
          flex: single ? '1 1 340px' : '1 1 100%',
          minWidth: 0,
          // The chart shows only when the card has room for it
          containerType: 'inline-size',
          p: { xs: 2, sm: 2.5 },
          borderRadius: 2,
          bgcolor: 'color-mix(in srgb, #d3ee9f 34%, var(--mui-palette-background-paper))',
        },
        (theme) =>
          theme.applyStyles('dark', {
            backgroundColor: 'color-mix(in srgb, #d3ee9f 8%, var(--mui-palette-background-paper))',
          }),
      ]}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 2, sm: 3 } }}>
        <GoalRing {...current} label={`${label}: ${current.done} מתוך ${current.target}`} />
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography component="h3" sx={{ fontSize: '1.25rem', fontWeight: 700, lineHeight: 1.3 }}>
            {label}
          </Typography>
          {single?.platformName && (
            <Typography sx={{ color: 'text.secondary' }}>
              <bdi>{single.platformName}</bdi>
            </Typography>
          )}
          <Typography>{left === 0 ? 'היעד הושג' : `נשארו עוד ${left}`}</Typography>
          {previous && (
            <Link
              component="button"
              variant="body2"
              onClick={onShowHistory}
              sx={{ color: 'text.secondary', textAlign: 'start' }}
            >
              {PREVIOUS_PERIOD_LABELS[period]}: {previous.done} מתוך {previous.target}
            </Link>
          )}
        </Box>
        <Box sx={{ display: 'none', '@container (min-width: 620px)': { display: 'block' } }}>
          <GoalChart group={group} onOpen={onShowHistory} />
        </Box>
        {single && <Box sx={{ alignSelf: 'flex-start', m: -1 }}>{renderMenu(single)}</Box>}
      </Box>

      {!single && (
        <Box
          component="ul"
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr 1fr',
              sm: 'repeat(auto-fit, minmax(170px, 1fr))',
            },
            gap: { xs: 1, sm: 1.5 },
            m: 0,
            mt: 2.5,
            p: 0,
            listStyle: 'none',
          }}
        >
          {goals.map((goal) => (
            <Box
              key={goal.id}
              component="li"
              sx={{
                minWidth: 0,
                px: 1.5,
                pt: 0.5,
                pb: 1.5,
                borderRadius: 1.5,
                bgcolor: 'background.paper',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Typography noWrap sx={{ flexGrow: 1, fontWeight: 600 }}>
                  <bdi>{goal.platformName}</bdi>
                </Typography>
                <Box sx={{ marginInlineEnd: -1 }}>{renderMenu(goal)}</Box>
              </Box>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 0.75 }}>
                <Box component="span" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  {goal.done}
                </Box>{' '}
                מתוך {goal.target}
              </Typography>
              <LinearProgress
                variant="determinate"
                value={getPercent(goal)}
                aria-label={`${label}, ${goal.platformName}: ${goal.done} מתוך ${goal.target}`}
                sx={{ height: 6, borderRadius: 3, bgcolor: 'divider' }}
              />
            </Box>
          ))}
        </Box>
      )}
    </Box>
  )
}
