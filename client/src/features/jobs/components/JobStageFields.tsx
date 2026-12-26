import TextField from '@mui/material/TextField'
import { SelectField } from '../../../shared/components/SelectField.tsx'
import type { JobStage } from '../../timeline/types/timeline.types.ts'
import { JOB_STAGE_LABELS } from '../../timeline/utils/eventLabels.ts'
import { NOT_APPLIED_LABEL } from '../utils/jobLabels.ts'

const STAGE_OPTIONS: Record<JobStage | '', string> = { '': NOT_APPLIED_LABEL, ...JOB_STAGE_LABELS }

interface JobStageFieldsProps {
  // Empty when the user has not applied yet
  stage: JobStage | ''
  date: string
  onStageChange: (stage: JobStage | '') => void
  onDateChange: (date: string) => void
}

// The stage that a new job is already in
export function JobStageFields({ stage, date, onStageChange, onDateChange }: JobStageFieldsProps) {
  return (
    <>
      <SelectField
        label="שלב"
        value={stage}
        labels={STAGE_OPTIONS}
        showEmpty
        onChange={onStageChange}
      />
      {stage !== '' && (
        <TextField
          label="מתי זה קרה"
          type="date"
          value={date}
          onChange={(event) => onDateChange(event.target.value)}
          required
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: '2999-12-31' } }}
        />
      )}
    </>
  )
}
