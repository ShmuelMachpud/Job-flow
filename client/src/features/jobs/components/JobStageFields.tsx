import TextField from '@mui/material/TextField'
import { SelectField } from '../../../shared/components/SelectField.tsx'
import { CvField } from '../../cvs/components/CvField.tsx'
import type { PickedCv } from '../../cvs/types/cvs.types.ts'
import type { JobStage } from '../../timeline/types/timeline.types.ts'
import { JOB_STAGE_LABELS } from '../../timeline/utils/eventLabels.ts'
import { NOT_APPLIED_LABEL } from '../utils/jobLabels.ts'

const STAGE_OPTIONS: Record<JobStage | '', string> = { '': NOT_APPLIED_LABEL, ...JOB_STAGE_LABELS }

interface JobStageFieldsProps {
  // Empty when the user has not applied yet
  stage: JobStage | ''
  date: string
  // The CV that was sent or is ready, for these two stages
  cv: PickedCv | null
  onStageChange: (stage: JobStage | '') => void
  onDateChange: (date: string) => void
  onCvChange: (cv: PickedCv | null) => void
}

// The stage that a new job is already in
export function JobStageFields({
  stage,
  date,
  cv,
  onStageChange,
  onDateChange,
  onCvChange,
}: JobStageFieldsProps) {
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
      {(stage === 'cv_sent' || stage === 'cv_ready') && (
        <CvField ready={stage === 'cv_ready'} value={cv} onChange={onCvChange} />
      )}
    </>
  )
}
