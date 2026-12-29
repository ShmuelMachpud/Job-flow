import { useState } from 'react'
import TuneIcon from '@mui/icons-material/Tune'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Popover from '@mui/material/Popover'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { SelectField } from '../../../shared/components/SelectField.tsx'
import type { useJobFilters } from '../hooks/useJobFilters.ts'
import type { Job } from '../types/jobs.types.ts'
import { FIT_FILTER_LABELS, UNKNOWN_PLATFORM_LABEL } from '../utils/jobLabels.ts'
import { JOB_SORT_LABELS, SENT_FILTER_LABELS } from '../utils/jobTable.ts'

interface JobFiltersProps {
  // Before filtering, to know what there is to filter by
  jobs: Job[]
  // Active and closed
  allJobs: Job[]
  filters: ReturnType<typeof useJobFilters>
}

// The filters that are needed less often than the stage, behind one button
export function JobFilters({ jobs, allJobs, filters }: JobFiltersProps) {
  const { sent, from, to, fit, platform, sortText, foldedCount } = filters
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const platformLabels = filters.getPlatformLabels(allJobs)

  return (
    <>
      <Button
        variant="outlined"
        startIcon={<TuneIcon />}
        onClick={(event) => setAnchor(event.currentTarget)}
        aria-haspopup="dialog"
        aria-expanded={anchor !== null}
        sx={{ flexShrink: 0, height: 40, bgcolor: 'background.paper' }}
      >
        {foldedCount > 0 ? `סינון (${foldedCount})` : 'סינון'}
      </Button>
      <Popover
        open={anchor !== null}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        // Mirrored for right-to-left: the button is at the left end of the page
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{
          paper: { role: 'dialog', 'aria-label': 'סינון המשרות', sx: { mt: 1, width: 300 } },
        }}
      >
        <Stack spacing={2} sx={{ p: 2, pt: 2.5 }}>
          <SelectField
            label="מתי נשלח"
            labels={SENT_FILTER_LABELS}
            value={sent}
            onChange={filters.setSent}
          />
          {sent === 'range' && (
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
              <DateField label="מתאריך" value={from} max={to} onChange={filters.setFrom} />
              <DateField label="עד תאריך" value={to} min={from} onChange={filters.setTo} />
            </Box>
          )}
          {/* "All" and one platform are the same. A platform that is gone from the jobs can still be in the address */}
          {(Object.keys(platformLabels).length > 2 || platform !== 'all') && (
            <SelectField
              label="פלטפורמה"
              labels={
                platform in platformLabels
                  ? platformLabels
                  : { ...platformLabels, [platform]: UNKNOWN_PLATFORM_LABEL }
              }
              value={platform}
              onChange={filters.setPlatform}
            />
          )}
          {/* Without any assessment there is nothing to filter by */}
          {(jobs.some((job) => job.fit !== null) || fit !== 'all') && (
            <SelectField
              label="התאמה"
              labels={FIT_FILTER_LABELS}
              value={fit}
              onChange={filters.setFit}
            />
          )}
          {/* On wide screens the columns' titles sort the table */}
          <Box sx={{ display: { xs: 'grid', md: 'none' } }}>
            <SelectField
              label="מיון"
              labels={JOB_SORT_LABELS}
              value={sortText}
              onChange={filters.setSortText}
            />
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button variant="contained" onClick={() => setAnchor(null)}>
              סיום
            </Button>
            {foldedCount > 0 && <Button onClick={filters.clearFolded}>ניקוי הסינון</Button>}
          </Box>
        </Stack>
      </Popover>
    </>
  )
}

interface DateFieldProps {
  label: string
  value: string
  min?: string
  max?: string
  onChange: (value: string) => void
}

function DateField({ label, value, min, max, onChange }: DateFieldProps) {
  return (
    <TextField
      type="date"
      label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      slotProps={{ inputLabel: { shrink: true }, htmlInput: { min, max } }}
    />
  )
}
