import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import type { Job, JobFit } from '../types/jobs.types.ts'
import { FIT_LABELS } from '../utils/jobLabels.ts'

// none is for the jobs that were not assessed yet
export type FitFilterValue = JobFit | 'none' | 'all'

const OPTIONS: Record<FitFilterValue, string> = { all: 'הכול', ...FIT_LABELS, none: 'לא הוערך' }

interface FitFilterProps {
  // The jobs to choose from, to count each option's
  jobs: Job[]
  value: FitFilterValue
  onChange: (value: FitFilterValue) => void
}

export function FitFilter({ jobs, value, onChange }: FitFilterProps) {
  const getCount = (option: FitFilterValue) =>
    option === 'all' ? jobs.length : jobs.filter((job) => (job.fit ?? 'none') === option).length

  return (
    <Stack
      direction="row"
      role="group"
      aria-label="סינון לפי התאמה"
      sx={{ flexWrap: 'wrap', gap: 1 }}
    >
      {(Object.keys(OPTIONS) as FitFilterValue[]).map((option) => (
        <Chip
          key={option}
          label={`${OPTIONS[option]} (${getCount(option)})`}
          color={option === value ? 'primary' : 'default'}
          variant={option === value ? 'filled' : 'outlined'}
          aria-pressed={option === value}
          onClick={() => onChange(option)}
        />
      ))}
    </Stack>
  )
}
