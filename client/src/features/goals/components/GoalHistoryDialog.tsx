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
import type { GoalGroup } from '../utils/goalGroups.ts'
import { describeHistory, formatPeriod } from '../utils/goalHistory.ts'
import { GOAL_ACTION_LABELS } from '../utils/goalLabels.ts'

interface GoalHistoryDialogProps {
  groups: GoalGroup[]
  // The one to show first
  groupKey: string
  onClose: () => void
}

// What the target was in each past day or week, and how much was done
export function GoalHistoryDialog({ groups, groupKey, onClose }: GoalHistoryDialogProps) {
  const [shownKey, setShownKey] = useState(groupKey)
  const group = groups.find(({ key }) => key === shownKey)
  useCloseOnBack(onClose)

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>יעדים קודמים</DialogTitle>
      <DialogContent>
        {groups.length > 1 && (
          <Box
            role="group"
            aria-label="איזה יעד להציג"
            sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}
          >
            {groups.map(({ key, action, period, goals }) => (
              <Chip
                key={key}
                label={[
                  `${GOAL_ACTION_LABELS[action]} ${period === 'day' ? 'ביום' : 'בשבוע'}`,
                  goals.length === 1 && goals[0].platformName,
                ]
                  .filter(Boolean)
                  .join(' · ')}
                color={key === shownKey ? 'primary' : 'default'}
                variant={key === shownKey ? 'filled' : 'outlined'}
                aria-pressed={key === shownKey}
                onClick={() => setShownKey(key)}
              />
            ))}
          </Box>
        )}

        {group && group.history.length === 0 && (
          <Typography sx={{ color: 'text.secondary' }}>
            {group.period === 'day'
              ? 'היעד התחיל היום. ממחר יופיעו כאן הימים הקודמים.'
              : 'היעד התחיל השבוע. משבוע הבא יופיעו כאן השבועות הקודמים.'}
          </Typography>
        )}

        {group && group.history.length > 0 && (
          <>
            <Typography sx={{ fontWeight: 600 }}>
              {describeHistory(group.period, group.history)}
            </Typography>
            <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
              {group.history.map((past) => (
                <Box
                  key={past.startDate}
                  component="li"
                  sx={{ py: 1.25, '& + &': { borderTop: 1, borderColor: 'divider' } }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
                    <Typography variant="body2" sx={{ flexGrow: 1 }}>
                      {formatPeriod(group.period, past.startDate)}
                    </Typography>
                    {past.percent >= 100 && (
                      <CheckCircleIcon color="primary" fontSize="small" titleAccess="היעד הושג" />
                    )}
                    <Typography variant="body2" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                      {past.done} מתוך {past.target}
                    </Typography>
                  </Box>
                  <LinearProgress
                    aria-hidden
                    variant="determinate"
                    value={past.percent}
                    sx={{ height: 6, borderRadius: 3, bgcolor: 'divider' }}
                  />
                  {past.parts.length > 1 && (
                    <Box
                      sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        columnGap: 2,
                        mt: 0.75,
                        typography: 'body2',
                        color: 'text.secondary',
                      }}
                    >
                      {past.parts.map(({ id, platformName, done, target }) => (
                        <span key={id}>
                          <bdi>{platformName}</bdi>: {done} מתוך {target}
                        </span>
                      ))}
                    </Box>
                  )}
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
