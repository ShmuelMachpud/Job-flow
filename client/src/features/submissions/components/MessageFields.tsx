import TextField from '@mui/material/TextField'
import { SelectField } from '../../../shared/components/SelectField.tsx'
import type { SubmissionValues, SubmitMethod } from '../types/submissions.types.ts'
import { MESSAGE_METHOD_LABELS } from '../utils/submissionLabels.ts'

const CHANNEL_OPTIONS: Partial<Record<SubmitMethod | '', string>> = {
  '': 'לא נבחר',
  ...MESSAGE_METHOD_LABELS,
}

interface MessageFieldsProps {
  values: SubmissionValues
  // Hides the recipient, for a message that is recorded on the recipient's own page
  hideRecipient: boolean
  onChange: (values: SubmissionValues) => void
}

// The channel of a message, and to whom it was sent
export function MessageFields({ values, hideRecipient, onChange }: MessageFieldsProps) {
  const { submitMethod, submitTo } = values

  return (
    <>
      <SelectField
        label="איפה נשלחה"
        value={submitMethod}
        labels={CHANNEL_OPTIONS as Record<SubmitMethod | '', string>}
        onChange={(method) => onChange({ submitMethod: method, submitTo })}
      />
      {submitMethod !== '' && !hideRecipient && (
        <TextField
          label="למי"
          value={submitTo}
          onChange={(event) => onChange({ submitMethod, submitTo: event.target.value })}
          slotProps={{ htmlInput: { dir: 'auto', maxLength: 200 } }}
        />
      )}
    </>
  )
}
