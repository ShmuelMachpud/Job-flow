import Box from '@mui/material/Box'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { Link } from 'react-router'
import type { Job } from '../types/jobs.types.ts'
import { JobFacts } from './JobFacts.tsx'
import { JobSummary } from './JobSummary.tsx'
import { JobUpdateButton } from './JobUpdateButton.tsx'
import { StageChip } from './StageChip.tsx'

interface JobListProps {
  jobs: Job[]
  // Not on the page of the person that they all go through
  withThrough?: boolean
  // Adds a button to each row that records what happened with the job
  onUpdate?: (job: Job) => void
}

// The jobs on a narrow screen, or on the page of something that they are linked to.
// Each row opens the job's page.
export function JobList({ jobs, withThrough = true, onUpdate }: JobListProps) {
  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
      <List disablePadding>
        {jobs.map((job, index) => (
          <ListItem
            key={job.id}
            disablePadding
            sx={{ display: 'block' }}
            divider={index < jobs.length - 1}
          >
            <ListItemButton
              component={Link}
              to={`/jobs/${job.id}`}
              sx={{ display: 'block', py: 2 }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 1.5,
                }}
              >
                <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                  <Typography sx={{ fontWeight: 600 }}>
                    <bdi>{job.role}</bdi>
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    <JobSummary job={job} />
                  </Typography>
                </Box>
                <Box sx={{ flexShrink: 0 }}>
                  <StageChip job={job} />
                </Box>
              </Box>
              <Box sx={{ mt: 1 }}>
                <JobFacts job={job} withThrough={withThrough} />
              </Box>
            </ListItemButton>
            {onUpdate && (
              <Box sx={{ px: 2, pb: 1.5 }}>
                <JobUpdateButton job={job} onUpdate={onUpdate} />
              </Box>
            )}
          </ListItem>
        ))}
      </List>
    </Paper>
  )
}
