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
import { GOAL_ACTION_LABELS } from '../utils/goalLabels.ts'
import { GoalCard } from './GoalCard.tsx'
import { GoalFormDialog } from './GoalFormDialog.tsx'
import { GoalHistoryDialog } from './GoalHistoryDialog.tsx'

type OpenDialog = { type: 'add' } | { type: 'edit' | 'delete' | 'history'; goal: Goal }

export function GoalsSection({ goals }: { goals: ReturnType<typeof useGoals> }) {
  const { state, retry, add, edit, remove } = goals
  const [dialog, setDialog] = useState<OpenDialog | null>(null)
  const closeDialog = () => setDialog(null)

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
                onClick={() => setDialog({ type: 'history', goal: state.items[0] })}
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
          sx={{
            display: 'grid',
            gridTemplateColumns: { sm: 'repeat(auto-fit, minmax(280px, 1fr))' },
            // One line that scrolls sideways on a phone, so that the tasks are in view too
            gridAutoFlow: { xs: 'column', sm: 'row' },
            gridAutoColumns: { xs: state.items.length > 1 ? '82%' : '100%', sm: 'auto' },
            overflowX: { xs: 'auto', sm: 'visible' },
            scrollSnapType: { xs: 'x mandatory', sm: 'none' },
            scrollbarWidth: 'none',
            '& > li': { scrollSnapAlign: 'start' },
            gap: 2,
            m: 0,
            p: 0,
            listStyle: 'none',
          }}
        >
          {state.items.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onShowHistory={() => setDialog({ type: 'history', goal })}
              onEdit={() => setDialog({ type: 'edit', goal })}
              onDelete={() => setDialog({ type: 'delete', goal })}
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
      {dialog?.type === 'history' && state.status === 'ready' && (
        <GoalHistoryDialog goals={state.items} goalId={dialog.goal.id} onClose={closeDialog} />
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
