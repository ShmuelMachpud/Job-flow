import { useState } from 'react'
import AddIcon from '@mui/icons-material/Add'
import HistoryIcon from '@mui/icons-material/History'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { DeleteDialog } from '../../../shared/components/DeleteDialog.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import type { useGoals } from '../hooks/useGoals.ts'
import type { Goal } from '../types/goals.types.ts'
import { getErrorText } from '../utils/goalErrors.ts'
import { groupGoals } from '../utils/goalGroups.ts'
import { GOAL_ACTION_LABELS } from '../utils/goalLabels.ts'
import { GoalFormDialog } from './GoalFormDialog.tsx'
import { GoalGroupCard } from './GoalGroupCard.tsx'
import { GoalHistoryDialog } from './GoalHistoryDialog.tsx'

type OpenDialog =
  { type: 'add' } | { type: 'edit' | 'delete'; goal: Goal } | { type: 'history'; groupKey: string }

export function GoalsSection({ goals }: { goals: ReturnType<typeof useGoals> }) {
  const { state, retry, add, edit, remove } = goals
  const [dialog, setDialog] = useState<OpenDialog | null>(null)
  const closeDialog = () => setDialog(null)

  const groups = state.status === 'ready' ? groupGoals(state.items) : []

  // As high as the goals, so that the tasks below stay in place
  if (state.status === 'loading') return <Skeleton variant="rounded" height={260} />

  return (
    <Stack component="section" spacing={1.5}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
        <Typography variant="h2">יעדים</Typography>
        {state.status === 'ready' && (
          <Stack direction="row" spacing={1}>
            {state.items.length > 0 && (
              <Button
                size="small"
                startIcon={<HistoryIcon />}
                onClick={() => setDialog({ type: 'history', groupKey: groups[0].key })}
              >
                יעדים קודמים
              </Button>
            )}
            <Button size="small" startIcon={<AddIcon />} onClick={() => setDialog({ type: 'add' })}>
              יעד חדש
            </Button>
          </Stack>
        )}
      </Stack>

      {state.status === 'error' && (
        <LoadError text={getErrorText(state.error, 'לא הצלחנו לטעון את היעדים.')} onRetry={retry} />
      )}

      {state.status === 'ready' && state.items.length === 0 && (
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          כמה לעשות בכל יום או שבוע, למשל 10 קורות חיים ביום. ההתקדמות נספרת לבד.
        </Typography>
      )}

      {state.status === 'ready' && state.items.length > 0 && (
        <Box
          component="ul"
          sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, m: 0, p: 0, listStyle: 'none' }}
        >
          {groups.map((group) => (
            <GoalGroupCard
              key={group.key}
              group={group}
              onShowHistory={() => setDialog({ type: 'history', groupKey: group.key })}
              onEdit={(goal) => setDialog({ type: 'edit', goal })}
              onDelete={(goal) => setDialog({ type: 'delete', goal })}
            />
          ))}
        </Box>
      )}

      {dialog?.type === 'add' && <GoalFormDialog goal={null} onSave={add} onClose={closeDialog} />}
      {dialog?.type === 'edit' && (
        <GoalFormDialog
          goal={dialog.goal}
          onSave={(input) => edit(dialog.goal.id, input)}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'history' && (
        <GoalHistoryDialog groups={groups} groupKey={dialog.groupKey} onClose={closeDialog} />
      )}
      {dialog?.type === 'delete' && (
        <DeleteDialog
          title="מחיקת יעד"
          getErrorText={getErrorText}
          onDelete={() => remove(dialog.goal.id)}
          onClose={closeDialog}
        >
          למחוק את היעד "{GOAL_ACTION_LABELS[dialog.goal.action]}"? גם ההיסטוריה שלו תימחק. מה שנרשם
          בציר הזמן יישאר.
        </DeleteDialog>
      )}
    </Stack>
  )
}
