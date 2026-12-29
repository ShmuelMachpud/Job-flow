import Chip from '@mui/material/Chip'
import { JOB_STAGE_LABELS } from '../../timeline/utils/eventLabels.ts'
import type { Job } from '../types/jobs.types.ts'
import { NOT_APPLIED_LABEL } from '../utils/jobLabels.ts'
import { STAGE_STYLES } from '../utils/stageStyle.ts'
import { StageIcon } from './StageIcon.tsx'

export function StageChip({ job: { stage } }: { job: Pick<Job, 'stage'> }) {
  const { color } = STAGE_STYLES[stage ?? 'none']

  return (
    <Chip
      size="small"
      icon={<StageIcon stage={stage ?? 'none'} />}
      label={stage === null ? NOT_APPLIED_LABEL : JOB_STAGE_LABELS[stage]}
      sx={{
        // Mixed with the page's own colors, so that it reads well in light and dark
        bgcolor: `color-mix(in srgb, ${color} 16%, var(--mui-palette-background-paper))`,
        color: `color-mix(in srgb, ${color} 55%, var(--mui-palette-text-primary))`,
        '& .MuiChip-icon': { color: 'inherit' },
      }}
    />
  )
}
