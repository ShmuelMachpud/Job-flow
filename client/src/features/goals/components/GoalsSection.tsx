import { useState } from 'react'
import AddIcon from '@mui/icons-material/Add'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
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

type OpenDialog = { type: 'add' } | { type: 'edit' | 'delete'; goal: Goal }

export function GoalsSection({ goals }: { goals: ReturnType<typeof useGoals> }) {
  const { state, retry, add, edit, remove } = goals
  const [dialog, setDialog] = useState<OpenDialog | null>(null)
  const closeDialog = () => setDialog(null)

  if (state.status === 'loading') return null

  return (
    <Paper variant="outlined" component="section" sx={{ px: 2, py: 1.5 }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
        <Typography variant="h2" sx={{ fontSize: '1rem' }}>
          יעדים
        </Typography>
        {state.status === 'ready' && (
          <Button size="small" startIcon={<AddIcon />} onClick={() => setDialog({ type: 'add' })}>
            יעד חדש
          </Button>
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
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))',
            columnGap: 4,
            rowGap: 1,
            m: 0,
            mt: 0.5,
            p: 0,
            listStyle: 'none',
          }}
        >
          {state.items.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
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
      {dialog?.type === 'delete' && (
        <DeleteDialog
          title="מחיקת יעד"
          getErrorText={getErrorText}
          onDelete={() => remove(dialog.goal.id)}
          onClose={closeDialog}
        >
          למחוק את היעד "{GOAL_ACTION_LABELS[dialog.goal.action]}"? מה שנרשם בציר הזמן יישאר.
        </DeleteDialog>
      )}
    </Paper>
  )
}
