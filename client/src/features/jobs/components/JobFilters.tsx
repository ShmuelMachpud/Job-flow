import { useState } from 'react'
import TuneIcon from '@mui/icons-material/Tune'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import { SelectField } from '../../../shared/components/SelectField.tsx'
import type { useJobFilters } from '../hooks/useJobFilters.ts'
import type { Job } from '../types/jobs.types.ts'
import { FIT_FILTER_LABELS } from '../utils/jobLabels.ts'
import { JOB_SORT_LABELS, SENT_FILTER_LABELS } from '../utils/jobTable.ts'

interface JobFiltersProps {
  // Before filtering, to know what there is to filter by
  jobs: Job[]
  // Active and closed
  allJobs: Job[]
  filters: ReturnType<typeof useJobFilters>
}

export function JobFilters({ jobs, allJobs, filters }: JobFiltersProps) {
  const { sent, from, to, fit, platform, sortText } = filters
  const { foldedCount } = filters
  // On a phone the fields would push the jobs down
  const [open, setOpen] = useState(false)
  const platformLabels = filters.getPlatformLabels(allJobs)

  return (
    <>
      <Button
        startIcon={<TuneIcon />}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        sx={{ display: { md: 'none' }, alignSelf: 'flex-start' }}
      >
        {foldedCount > 0 ? `סינון ומיון (${foldedCount})` : 'סינון ומיון'}
      </Button>
      <Box
        sx={{
          display: { xs: open ? 'grid' : 'none', md: 'grid' },
          gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(auto-fill, 200px)' },
          alignItems: 'center',
          gap: 1.5,
          '& .MuiInputBase-root': { bgcolor: 'background.paper' },
          '& .MuiInputBase-input': { py: 1.25 },
        }}
      >
        <SelectField
          label="מתי נשלח"
          labels={SENT_FILTER_LABELS}
          value={sent}
          onChange={filters.setSent}
        />
        {/* "All" and one platform are the same. A platform that is gone from the jobs can still be in the address */}
        {(Object.keys(platformLabels).length > 2 || platform !== 'all') && (
          <SelectField
            label="פלטפורמה"
            labels={
              platform in platformLabels
                ? platformLabels
                : { ...platformLabels, [platform]: 'לא נמצאה' }
            }
            value={platform}
            onChange={filters.setPlatform}
          />
        )}
        {/* Without any assessment there is nothing to filter by */}
        {jobs.some((job) => job.fit !== null) && (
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
        {sent === 'range' && (
          <>
            <DateField label="מתאריך" value={from} max={to} onChange={filters.setFrom} />
            <DateField label="עד תאריך" value={to} min={from} onChange={filters.setTo} />
          </>
        )}
        {filters.isFiltered && (
          <Button onClick={filters.clear} sx={{ justifySelf: 'start' }}>
            ניקוי הסינון
          </Button>
        )}
      </Box>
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
