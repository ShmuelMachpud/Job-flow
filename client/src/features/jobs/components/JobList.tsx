import WorkOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined'
import Box from '@mui/material/Box'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import { Link } from 'react-router'
import { Monogram } from '../../../shared/components/Monogram.tsx'
import { TaskDateChip } from '../../tasks/components/TaskDateChip.tsx'
import type { Job } from '../types/jobs.types.ts'
import { isClosed } from '../utils/jobStatus.ts'
import { FitChip } from './FitChip.tsx'
import { JobSummary } from './JobSummary.tsx'
import { StageChip } from './StageChip.tsx'
import { StageRoute } from './StageRoute.tsx'

interface JobListProps {
  jobs: Job[]
  // Another line about a job, or null for none
  getNote?: (job: Job) => string | null
}

// Each row opens the job's page
export function JobList({ jobs, getNote }: JobListProps) {
  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
      <List disablePadding>
        {jobs.map((job, index) => {
          const closed = isClosed(job)
          const note = getNote?.(job)
          return (
            <ListItem key={job.id} disablePadding divider={index < jobs.length - 1}>
              <ListItemButton
                component={Link}
                to={`/jobs/${job.id}`}
                sx={{ gap: 2, py: 1.5, alignItems: { xs: 'flex-start', sm: 'center' } }}
              >
                <Monogram name={job.companyName} fallback={<WorkOutlinedIcon />} />
                <Box
                  sx={{
                    flexGrow: 1,
                    minWidth: 0,
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    alignItems: { sm: 'center' },
                    columnGap: 2,
                    rowGap: 1,
                  }}
                >
                  <ListItemText
                    primary={<bdi>{job.role}</bdi>}
                    secondary={
                      <>
                        <JobSummary job={job} />
                        {note && (
                          <Box component="span" sx={{ display: 'block' }}>
                            {note}
                          </Box>
                        )}
                      </>
                    }
                    sx={{ m: 0, minWidth: 0, overflowWrap: 'anywhere' }}
                  />
                  {job.fit && (
                    <Box sx={{ flexShrink: 0 }}>
                      <FitChip fit={job.fit} />
                    </Box>
                  )}
                  {job.nextTaskDate && !closed && (
                    <Box sx={{ flexShrink: 0 }}>
                      <TaskDateChip date={job.nextTaskDate} withTitle />
                    </Box>
                  )}
                  <Stack
                    direction={{ xs: 'row', sm: 'column' }}
                    sx={{ alignItems: 'center', gap: 0.5, minWidth: { sm: 132 }, flexShrink: 0 }}
                  >
                    <StageChip job={job} />
                    {!closed && <StageRoute job={job} />}
                  </Stack>
                </Box>
              </ListItemButton>
            </ListItem>
          )
        })}
      </List>
    </Paper>
  )
}
