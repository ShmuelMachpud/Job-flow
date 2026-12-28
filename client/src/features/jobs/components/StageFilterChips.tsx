import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import type { Job } from '../types/jobs.types.ts'
import type { StageFilter } from '../hooks/useJobFilters.ts'

interface StageFilterChipsProps {
  // Counted by stage
  jobs: Job[]
  labels: Partial<Record<StageFilter, string>>
  value: StageFilter
  onChange: (value: StageFilter) => void
}

// How many jobs are in each stage. Pressing one shows only its jobs
export function StageFilterChips({ jobs, labels, value, onChange }: StageFilterChipsProps) {
  return (
    <Box
      role="group"
      aria-label="סינון לפי סטטוס"
      sx={{
        display: 'flex',
        gap: 1,
        // One line that scrolls sideways on a phone
        flexWrap: { xs: 'nowrap', md: 'wrap' },
        overflowX: { xs: 'auto', md: 'visible' },
        scrollbarWidth: 'none',
      }}
    >
      {(Object.entries(labels) as [StageFilter, string][]).map(([stage, label]) => {
        const count =
          stage === 'all'
            ? jobs.length
            : jobs.filter((job) => (job.stage ?? 'none') === stage).length
        return (
          <Chip
            key={stage}
            label={`${label} (${count})`}
            color={stage === value ? 'primary' : 'default'}
            variant={stage === value ? 'filled' : 'outlined'}
            aria-pressed={stage === value}
            onClick={() => onChange(stage)}
            sx={{ flexShrink: 0 }}
          />
        )
      })}
    </Box>
  )
}
