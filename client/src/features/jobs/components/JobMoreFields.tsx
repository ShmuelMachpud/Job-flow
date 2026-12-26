import TextField from '@mui/material/TextField'
import { SelectField } from '../../../shared/components/SelectField.tsx'
import type { EmploymentScope, WorkMode } from '../types/jobs.types.ts'
import { isValidOptionalUrl, type JobFormValues } from '../utils/jobForm.ts'
import { EMPLOYMENT_SCOPE_LABELS, WORK_MODE_LABELS } from '../utils/jobLabels.ts'

const WORK_MODE_OPTIONS: Record<WorkMode | '', string> = { '': 'לא נבחר', ...WORK_MODE_LABELS }
const SCOPE_OPTIONS: Record<EmploymentScope | '', string> = {
  '': 'לא נבחר',
  ...EMPLOYMENT_SCOPE_LABELS,
}

interface JobMoreFieldsProps {
  values: JobFormValues
  // Hides the publisher, the date and the text, which belong to the publication
  withPublication: boolean
  showInvalidUrl: boolean
  onChange: (changes: Partial<JobFormValues>) => void
}

// The fields that most jobs can do without
export function JobMoreFields({
  values,
  withPublication,
  showInvalidUrl,
  onChange,
}: JobMoreFieldsProps) {
  const applyUrlInvalid = showInvalidUrl && !isValidOptionalUrl(values.applyUrl)

  return (
    <>
      <TextField
        label="לקוח"
        value={values.clientName}
        onChange={(event) => onChange({ clientName: event.target.value })}
        helperText="מקום העבודה בפועל, כשהחברה המגייסת היא סוכנות או מיקור חוץ"
        slotProps={{ htmlInput: { dir: 'auto', maxLength: 200 } }}
      />
      <TextField
        label="מיקום"
        value={values.location}
        onChange={(event) => onChange({ location: event.target.value })}
        slotProps={{ htmlInput: { dir: 'auto', maxLength: 200 } }}
      />
      <SelectField
        label="מאיפה עובדים"
        value={values.workMode}
        labels={WORK_MODE_OPTIONS}
        onChange={(workMode) => onChange({ workMode })}
      />
      <SelectField
        label="היקף"
        value={values.employmentScope}
        labels={SCOPE_OPTIONS}
        onChange={(employmentScope) => onChange({ employmentScope })}
      />
      <TextField
        label="רמת ניסיון"
        value={values.experienceLevel}
        onChange={(event) => onChange({ experienceLevel: event.target.value })}
        slotProps={{ htmlInput: { dir: 'auto', maxLength: 200 } }}
      />
      <TextField
        label="קישור להגשה"
        value={values.applyUrl}
        onChange={(event) => onChange({ applyUrl: event.target.value })}
        error={applyUrlInvalid}
        helperText={applyUrlInvalid ? 'הקישור לא תקין' : undefined}
        slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'url', maxLength: 1900 } }}
      />
      {!withPublication && (
        <>
          <TextField
            label="פורסם על ידי"
            value={values.publishedBy}
            onChange={(event) => onChange({ publishedBy: event.target.value })}
            helperText="האדם, העמוד או הקבוצה שפרסמו"
            slotProps={{ htmlInput: { dir: 'auto', maxLength: 200 } }}
          />
          <TextField
            label="תאריך פרסום"
            type="date"
            value={values.publishedDate}
            onChange={(event) => onChange({ publishedDate: event.target.value })}
            slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: '2999-12-31' } }}
          />
        </>
      )}
      <TextField
        label="דרישות"
        value={values.requirements}
        onChange={(event) => onChange({ requirements: event.target.value })}
        multiline
        minRows={2}
        maxRows={8}
        slotProps={{ htmlInput: { dir: 'auto', maxLength: 5000 } }}
      />
      {!withPublication && (
        <TextField
          label="הטקסט המקורי"
          value={values.postText}
          onChange={(event) => onChange({ postText: event.target.value })}
          multiline
          minRows={2}
          maxRows={8}
          slotProps={{ htmlInput: { dir: 'auto', maxLength: 10000 } }}
        />
      )}
      <TextField
        label="הערות"
        value={values.notes}
        onChange={(event) => onChange({ notes: event.target.value })}
        multiline
        minRows={2}
        maxRows={8}
        slotProps={{ htmlInput: { dir: 'auto', maxLength: 5000 } }}
      />
    </>
  )
}
