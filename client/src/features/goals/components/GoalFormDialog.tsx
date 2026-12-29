import { useState } from 'react'
import Alert from '@mui/material/Alert'
import TextField from '@mui/material/TextField'
import { FormDialog } from '../../../shared/components/FormDialog.tsx'
import { SelectField } from '../../../shared/components/SelectField.tsx'
import { usePlatforms } from '../../platforms/hooks/usePlatforms.ts'
import type { Goal, GoalAction, GoalInput, GoalPeriod } from '../types/goals.types.ts'
import { getErrorText } from '../utils/goalErrors.ts'
import { GOAL_ACTION_LABELS, GOAL_PERIOD_LABELS } from '../utils/goalLabels.ts'

const MAX_TARGET = 1000

interface GoalFormDialogProps {
  // The goal to edit, or null to add a new one
  goal: Goal | null
  onSave: (input: GoalInput) => Promise<unknown>
  onClose: () => void
}

export function GoalFormDialog({ goal, onSave, onClose }: GoalFormDialogProps) {
  const platforms = usePlatforms().state
  const [action, setAction] = useState<GoalAction>(goal?.action ?? 'cv_sent')
  const [target, setTarget] = useState(goal ? String(goal.target) : '')
  const [period, setPeriod] = useState<GoalPeriod>(goal?.period ?? 'day')
  // Empty for every platform
  const [platformId, setPlatformId] = useState(goal?.platformId ? String(goal.platformId) : '')

  const platformLabels: Record<string, string> = { '': 'כל הפלטפורמות' }
  // The goal's own platform is here before the list loads
  if (goal?.platformId) platformLabels[goal.platformId] = goal.platformName ?? ''
  if (platforms.status === 'ready') {
    for (const { id, name } of platforms.items) platformLabels[id] = name
  }

  const targetNumber = Number(target)
  const targetOk = Number.isInteger(targetNumber) && targetNumber >= 1 && targetNumber <= MAX_TARGET

  // A new target counts from now on. A goal for something else has no history yet
  const restarts =
    goal !== null &&
    (action !== goal.action ||
      period !== goal.period ||
      platformId !== String(goal.platformId ?? ''))

  const handleSubmit = async () => {
    await onSave({
      action,
      target: targetNumber,
      period,
      platformId: platformId ? Number(platformId) : null,
    })
    return true
  }

  return (
    <FormDialog
      title={goal ? 'עריכת יעד' : 'יעד חדש'}
      canSave={targetOk}
      getErrorText={getErrorText}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <SelectField
        label="מה לעשות"
        value={action}
        labels={GOAL_ACTION_LABELS}
        onChange={setAction}
      />
      <TextField
        label="כמה"
        type="number"
        value={target}
        onChange={(event) => setTarget(event.target.value)}
        required
        autoFocus
        error={target !== '' && !targetOk}
        helperText={target !== '' && !targetOk ? `מספר שלם מ-1 עד ${MAX_TARGET}` : undefined}
        slotProps={{ htmlInput: { min: 1, max: MAX_TARGET, step: 1, inputMode: 'numeric' } }}
      />
      <SelectField
        label="כל כמה זמן"
        value={period}
        labels={GOAL_PERIOD_LABELS}
        onChange={setPeriod}
      />
      <SelectField
        label="פלטפורמה"
        value={platformId}
        labels={platformLabels}
        showEmpty
        onChange={setPlatformId}
      />
      {platforms.status === 'error' && (
        <Alert severity="error">לא הצלחנו לטעון את הפלטפורמות</Alert>
      )}
      {restarts && (
        <Alert severity="warning">
          זה יעד למשהו אחר, אז ההיסטוריה שלו תתחיל מחדש. כדי לשמור אותה אפשר להוסיף יעד חדש.
        </Alert>
      )}
      <Alert severity="info">
        היעד מתקדם לבד לפי מה שרושמים בציר הזמן של המשרות ואנשי הקשר, ומתחיל מאפס בכל יום או שבוע.
      </Alert>
    </FormDialog>
  )
}
