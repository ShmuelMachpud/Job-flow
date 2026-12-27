import { useState } from 'react'
import WorkOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import { Link, useNavigate } from 'react-router'
import { AddButton } from '../../../shared/components/AddButton.tsx'
import { EmptyState } from '../../../shared/components/EmptyState.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { Monogram } from '../../../shared/components/Monogram.tsx'
import { Page } from '../../../shared/components/Page.tsx'
import { TaskDateChip } from '../../tasks/components/TaskDateChip.tsx'
import { useJobs } from '../hooks/useJobs.ts'
import { getErrorText } from '../utils/jobErrors.ts'
import { EMPTY_JOB_FORM } from '../utils/jobForm.ts'
import { isClosed } from '../utils/jobStatus.ts'
import { FitChip } from './FitChip.tsx'
import { FitFilter, type FitFilterValue } from './FitFilter.tsx'
import { JobFormDialog } from './JobFormDialog.tsx'
import { JobSummary } from './JobSummary.tsx'
import { StageChip } from './StageChip.tsx'
import { StageRoute } from './StageRoute.tsx'

export function JobsPage() {
  const navigate = useNavigate()
  const { state, retry, add } = useJobs()
  const [showClosed, setShowClosed] = useState(false)
  const [fit, setFit] = useState<FitFilterValue>('all')
  const [adding, setAdding] = useState(false)

  const jobs = state.status === 'ready' ? state.items : []
  const closedCount = jobs.filter(isClosed).length
  const tabJobs = jobs.filter((job) => isClosed(job) === showClosed)
  const shownJobs = tabJobs.filter((job) => fit === 'all' || (job.fit ?? 'none') === fit)

  const addButton = <AddButton label="משרה חדשה" onClick={() => setAdding(true)} />

  return (
    <Page
      title="משרות"
      actions={jobs.length > 0 && addButton}
      headerFooter={
        jobs.length > 0 && (
          <Tabs
            aria-label="אילו משרות להציג"
            value={showClosed ? 'closed' : 'active'}
            onChange={(_event, value: 'active' | 'closed') => setShowClosed(value === 'closed')}
          >
            <Tab value="active" label={`פעילות (${jobs.length - closedCount})`} />
            <Tab value="closed" label={`סגורות (${closedCount})`} />
          </Tabs>
        )
      }
    >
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
        <EmptyState
          icon={<WorkOutlinedIcon />}
          title="עוד לא הוספת משרות"
          text="מספיק לרשום את התפקיד. את שאר הפרטים אפשר להשלים אחר כך."
          action={addButton}
        />
      )}

      {/* Without any assessment there is nothing to filter by */}
      {jobs.some((job) => job.fit !== null) && (
        <FitFilter jobs={tabJobs} value={fit} onChange={setFit} />
      )}

      {jobs.length > 0 && shownJobs.length === 0 && (
        <EmptyState
          icon={<WorkOutlinedIcon />}
          title={
            tabJobs.length > 0
              ? 'אין משרות בסינון הזה'
              : showClosed
                ? 'אין משרות סגורות'
                : 'אין משרות פעילות'
          }
        />
      )}

      {shownJobs.length > 0 && (
        <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
          <List disablePadding>
            {shownJobs.map((job, index) => (
              <ListItem key={job.id} disablePadding divider={index < shownJobs.length - 1}>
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
                      secondary={<JobSummary job={job} />}
                      sx={{ m: 0, minWidth: 0, overflowWrap: 'anywhere' }}
                    />
                    {job.fit && (
                      <Box sx={{ flexShrink: 0 }}>
                        <FitChip fit={job.fit} />
                      </Box>
                    )}
                    {job.nextTaskDate && !showClosed && (
                      <Box sx={{ flexShrink: 0 }}>
                        <TaskDateChip date={job.nextTaskDate} withTitle />
                      </Box>
                    )}
                    <Stack
                      direction={{ xs: 'row', sm: 'column' }}
                      sx={{ alignItems: 'center', gap: 0.5, minWidth: { sm: 132 }, flexShrink: 0 }}
                    >
                      <StageChip job={job} />
                      {!showClosed && <StageRoute job={job} />}
                    </Stack>
                  </Box>
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Paper>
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
    </Page>
  )
}
