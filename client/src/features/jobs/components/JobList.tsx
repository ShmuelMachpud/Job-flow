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
import type { Job } from '../types/jobs.types.ts'
import { isClosed } from '../utils/jobStatus.ts'
import { FitChip } from './FitChip.tsx'
import { JobFacts } from './JobFacts.tsx'
import { JobSummary } from './JobSummary.tsx'
import { StageChip } from './StageChip.tsx'
import { StageRoute } from './StageRoute.tsx'

// Each row opens the job's page
export function JobList({ jobs }: { jobs: Job[] }) {
  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
      <List disablePadding>
        {jobs.map((job, index) => {
          const closed = isClosed(job)
          return (
            <ListItem key={job.id} disablePadding divider={index < jobs.length - 1}>
              <ListItemButton
                component={Link}
                to={`/jobs/${job.id}`}
                sx={{ gap: 2, py: 2, alignItems: 'flex-start' }}
              >
                {/* On a phone the text needs the width */}
                <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                  <Monogram name={job.companyName} fallback={<WorkOutlinedIcon />} />
                </Box>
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
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <ListItemText
                      primary={<bdi>{job.role}</bdi>}
                      secondary={<JobSummary job={job} withRecruiter={false} />}
                      sx={{ m: 0, mb: 1, overflowWrap: 'anywhere' }}
                    />
                    <JobFacts job={job} />
                  </Box>
                  {job.fit && (
                    <Box sx={{ flexShrink: 0 }}>
                      <FitChip fit={job.fit} />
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
