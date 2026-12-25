import { useState } from 'react'
import CircularProgress from '@mui/material/CircularProgress'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import { Link, useNavigate } from 'react-router'
import { FollowUpChip } from '../../../shared/components/FollowUpChip.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { PageHeader } from '../../../shared/components/PageHeader.tsx'
import { useJobs } from '../hooks/useJobs.ts'
import { getErrorText } from '../utils/jobErrors.ts'
import { EMPTY_JOB_FORM } from '../utils/jobForm.ts'
import { isClosed } from '../utils/jobStatus.ts'
import { JobFormDialog } from './JobFormDialog.tsx'
import { JobSummary } from './JobSummary.tsx'
import { StageChip } from './StageChip.tsx'

export function JobsPage() {
  const navigate = useNavigate()
  const { state, retry, add } = useJobs()
  const [showClosed, setShowClosed] = useState(false)
  const [adding, setAdding] = useState(false)

  const jobs = state.status === 'ready' ? state.items : []
  const closedCount = jobs.filter(isClosed).length
  const shownJobs = jobs.filter((job) => isClosed(job) === showClosed)

  return (
    <Stack spacing={3}>
      <PageHeader
        title="משרות"
        onAdd={state.status === 'ready' ? () => setAdding(true) : undefined}
      />

      {state.status === 'loading' && (
        <CircularProgress aria-label="טוען" sx={{ alignSelf: 'center' }} />
      )}

      {state.status === 'error' && (
        <LoadError
          text={getErrorText(state.error, 'לא הצלחנו לטעון את המשרות.')}
          onRetry={retry}
        />
      )}

      {state.status === 'ready' && jobs.length === 0 && (
        <Typography sx={{ color: 'text.secondary' }}>עוד לא הוספת משרות.</Typography>
      )}

      {jobs.length > 0 && (
        <>
          <ToggleButtonGroup
            exclusive
            size="small"
            aria-label="אילו משרות להציג"
            value={showClosed}
            onChange={(_event, value: boolean | null) => {
              if (value !== null) setShowClosed(value)
            }}
          >
            <ToggleButton value={false}>פעילות ({jobs.length - closedCount})</ToggleButton>
            <ToggleButton value={true}>סגורות ({closedCount})</ToggleButton>
          </ToggleButtonGroup>

          {shownJobs.length === 0 && (
            <Typography sx={{ color: 'text.secondary' }}>
              {showClosed ? 'אין משרות סגורות.' : 'אין משרות פעילות.'}
            </Typography>
          )}

          {shownJobs.length > 0 && (
            <Paper variant="outlined">
              <List disablePadding>
                {shownJobs.map((job, index) => (
                  <ListItem key={job.id} disablePadding divider={index < shownJobs.length - 1}>
                    <ListItemButton
                      component={Link}
                      to={`/jobs/${job.id}`}
                      sx={{ flexWrap: 'wrap', columnGap: 2 }}
                    >
                      <ListItemText
                        primary={<bdi>{job.role}</bdi>}
                        secondary={<JobSummary job={job} />}
                        sx={{ flexBasis: 200, minWidth: 0, overflowWrap: 'anywhere' }}
                      />
                      <Stack direction="row" spacing={1}>
                        {job.followUpDate && !showClosed && (
                          <FollowUpChip date={job.followUpDate} />
                        )}
                        <StageChip job={job} />
                      </Stack>
                    </ListItemButton>
                  </ListItem>
                ))}
              </List>
            </Paper>
          )}
        </>
      )}

      {adding && (
        <JobFormDialog
          title="משרה חדשה"
          initialValues={EMPTY_JOB_FORM}
          withStage
          onSave={async (input) => {
            const job = await add(input)
            await navigate(`/jobs/${job.id}`)
          }}
          onClose={() => setAdding(false)}
        />
      )}
    </Stack>
  )
}
