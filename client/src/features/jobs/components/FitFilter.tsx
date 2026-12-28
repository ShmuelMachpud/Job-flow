import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import type { Job } from '../types/jobs.types.ts'
import { FIT_FILTER_LABELS, type FitFilterValue } from '../utils/jobLabels.ts'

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
      {(Object.keys(FIT_FILTER_LABELS) as FitFilterValue[]).map((option) => (
        <Chip
          key={option}
          label={`${FIT_FILTER_LABELS[option]} (${getCount(option)})`}
          color={option === value ? 'primary' : 'default'}
          variant={option === value ? 'filled' : 'outlined'}
          aria-pressed={option === value}
          onClick={() => onChange(option)}
        />
      ))}
    </Stack>
  )
}
