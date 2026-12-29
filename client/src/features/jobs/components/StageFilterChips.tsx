import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import type { Job } from '../types/jobs.types.ts'
import type { StageFilter } from '../hooks/useJobFilters.ts'
import { STAGE_STYLES } from '../utils/stageStyle.ts'
import { StageIcon } from './StageIcon.tsx'

interface StageFilterChipsProps {
  // Counted by stage
  jobs: Job[]
  labels: Partial<Record<StageFilter, string>>
  value: StageFilter
  onChange: (value: StageFilter) => void
}

// How many jobs are in each stage. Pressing one shows only its jobs, and pressing it again shows all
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
        const selected = stage === value
        return (
          <Chip
            key={stage}
            icon={stage === 'all' ? undefined : <StageIcon stage={stage} />}
            label={
              <>
                {label}{' '}
                <Box component="span" sx={{ opacity: 0.75, ml: 0.25 }}>
                  {count}
                </Box>
              </>
            }
            color={selected ? 'primary' : 'default'}
            variant={selected ? 'filled' : 'outlined'}
            aria-pressed={selected}
            onClick={() => onChange(selected ? 'all' : stage)}
            sx={{
              flexShrink: 0,
              '& .MuiChip-icon': { fontSize: 18 },
              ...(!selected && {
                bgcolor: 'background.paper',
                '& .MuiChip-icon': {
                  fontSize: 18,
                  color: stage === 'all' ? undefined : STAGE_STYLES[stage].color,
                },
              }),
            }}
          />
        )
      })}
    </Box>
  )
}
