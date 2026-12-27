import TextField from '@mui/material/TextField'
import { SelectField } from '../../../shared/components/SelectField.tsx'
import type { SubmissionValues, SubmitMethod } from '../types/submissions.types.ts'
import { isValidSubmission } from '../utils/submissionForm.ts'
import { SUBMIT_METHOD_LABELS, SUBMIT_TO_LABELS } from '../utils/submissionLabels.ts'

const METHOD_OPTIONS: Record<SubmitMethod | '', string> = {
  '': 'לא נבחר',
  ...SUBMIT_METHOD_LABELS,
}

interface SubmissionFieldsProps {
  // Such as "איך מגישים"
  label: string
  values: SubmissionValues
  showInvalid: boolean
  onChange: (values: SubmissionValues) => void
}

export function SubmissionFields({ label, values, showInvalid, onChange }: SubmissionFieldsProps) {
  const { submitMethod, submitTo } = values
  const detailLabel = submitMethod && SUBMIT_TO_LABELS[submitMethod]
  const invalid = showInvalid && !isValidSubmission(values)
  const isAddress = submitMethod === 'website' || submitMethod === 'email'

  return (
    <>
      <SelectField
        label={label}
        value={submitMethod}
        labels={METHOD_OPTIONS}
        // The detail of one method does not fit another
        onChange={(method) => onChange({ submitMethod: method, submitTo: '' })}
      />
      {detailLabel && (
        <TextField
          label={detailLabel}
          value={submitTo}
          onChange={(event) => onChange({ submitMethod, submitTo: event.target.value })}
          error={invalid}
          helperText={invalid ? 'הקישור לא תקין' : undefined}
          slotProps={{
            htmlInput: {
              dir: isAddress ? 'ltr' : 'auto',
              inputMode: { website: 'url', email: 'email' }[submitMethod as string] ?? 'text',
              maxLength: 1900,
            },
          }}
        />
      )}
    </>
  )
}
