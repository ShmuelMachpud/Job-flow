import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import { formatDate } from '../../../shared/utils/date.ts'
import type { useJobFilters } from '../hooks/useJobFilters.ts'
import type { Job } from '../types/jobs.types.ts'
import { FIT_FILTER_LABELS, UNKNOWN_PLATFORM_LABEL } from '../utils/jobLabels.ts'
import { SENT_FILTER_LABELS } from '../utils/jobTable.ts'

interface ActiveJobFiltersProps {
  // Active and closed
  allJobs: Job[]
  filters: ReturnType<typeof useJobFilters>
}

// What was chosen behind the filter button, so that it is clear why some jobs are missing.
// Each one can be removed here.
export function ActiveJobFilters({ allJobs, filters }: ActiveJobFiltersProps) {
  const { sent, from, to, platform, fit } = filters
  if (filters.foldedCount === 0) return null

  const range = [from && `מ-${formatDate(from)}`, to && `עד ${formatDate(to)}`]
    .filter(Boolean)
    .join(' ')
  const platformName = filters.getPlatformLabels(allJobs)[platform] ?? UNKNOWN_PLATFORM_LABEL

  return (
    <Box
      role="group"
      aria-label="הסינון הפעיל"
      sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}
    >
      {sent !== 'all' && (
        <Chip
          size="small"
          label={`נשלח: ${(sent === 'range' && range) || SENT_FILTER_LABELS[sent]}`}
          onDelete={() => filters.setSent('all')}
        />
      )}
      {platform !== 'all' && (
        <Chip
          size="small"
          label={
            <>
              פלטפורמה: <bdi>{platformName}</bdi>
            </>
          }
          onDelete={() => filters.setPlatform('all')}
        />
      )}
      {fit !== 'all' && (
        <Chip
          size="small"
          label={`התאמה: ${FIT_FILTER_LABELS[fit]}`}
          onDelete={() => filters.setFit('all')}
        />
      )}
    </Box>
  )
}
