import Chip from '@mui/material/Chip'
import { JOB_STAGE_LABELS } from '../../timeline/utils/eventLabels.ts'
import type { Job } from '../types/jobs.types.ts'
import { NOT_APPLIED_LABEL } from '../utils/jobLabels.ts'
import { isClosed } from '../utils/jobStatus.ts'

export function StageChip({ job }: { job: Pick<Job, 'stage'> }) {
  if (job.stage === null) return <Chip size="small" variant="outlined" label={NOT_APPLIED_LABEL} />

  return (
    <Chip
      size="small"
      color={isClosed(job) ? 'default' : 'primary'}
      label={JOB_STAGE_LABELS[job.stage]}
    />
  )
}
