import { useState } from 'react'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Link, useNavigate, useParams } from 'react-router'
import { DeleteDialog } from '../../../shared/components/DeleteDialog.tsx'
import { FollowUpChip } from '../../../shared/components/FollowUpChip.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { Timeline } from '../../timeline/components/Timeline.tsx'
import { createJob, deleteJob } from '../api/jobs.api.ts'
import { useJob } from '../hooks/useJob.ts'
import { getErrorText } from '../utils/jobErrors.ts'
import { getJobFormValues, getSamePostValues } from '../utils/jobForm.ts'
import { isClosed } from '../utils/jobStatus.ts'
import { JobDetails } from './JobDetails.tsx'
import { JobFormDialog } from './JobFormDialog.tsx'
import { JobSummary } from './JobSummary.tsx'
import { JobText } from './JobText.tsx'
import { StageChip } from './StageChip.tsx'

export function JobPage() {
  const { id = '' } = useParams()
  // The key starts the page over when it moves from one job to another
  return <JobPageContent key={id} id={id} />
}

function JobPageContent({ id }: { id: string }) {
  const navigate = useNavigate()
  const { state, retry, refresh, edit } = useJob(id)
  const [dialog, setDialog] = useState<'edit' | 'same-post' | 'delete' | null>(null)
  const closeDialog = () => setDialog(null)

  return (
    <Stack spacing={3}>
      <Button component={Link} to="/jobs" size="small" sx={{ alignSelf: 'flex-start' }}>
        חזרה למשרות
      </Button>

      {state.status === 'loading' && (
        <CircularProgress aria-label="טוען" sx={{ alignSelf: 'center' }} />
      )}

      {state.status === 'error' && (
        <LoadError
          text={getErrorText(state.error, 'לא הצלחנו לטעון את המשרה.')}
          onRetry={retry}
        />
      )}

      {state.status === 'ready' && (
        <>
          <Stack
            direction="row"
            spacing={2}
            sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}
          >
            <Stack spacing={1} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
              <Typography variant="h4" component="h1">
                <bdi>{state.job.role}</bdi>
              </Typography>
              <Typography sx={{ color: 'text.secondary' }}>
                <JobSummary job={state.job} />
              </Typography>
              <Stack direction="row" spacing={1}>
                <StageChip job={state.job} />
                {state.job.followUpDate && !isClosed(state.job) && (
                  <FollowUpChip date={state.job.followUpDate} />
                )}
              </Stack>
            </Stack>
            <Stack direction="row" sx={{ flexShrink: 0 }}>
              <Button onClick={() => setDialog('edit')}>עריכה</Button>
              <Button color="error" onClick={() => setDialog('delete')}>
                מחיקה
              </Button>
            </Stack>
          </Stack>

          <JobDetails job={state.job} />
          <Button
            variant="outlined"
            size="small"
            onClick={() => setDialog('same-post')}
            sx={{ alignSelf: 'flex-start' }}
          >
            משרה נוספת מאותו פרסום
          </Button>

          <Timeline
            owner={{ type: 'job', id: state.job.id }}
            title="ציר זמן"
            addLabel="עדכון"
            emptyText="עוד אין כאן כלום. רושמים כאן כל מה שקרה, והשלב מתעדכן בהתאם."
            onChange={() => void refresh()}
          />

          <JobText title="הערות" text={state.job.notes} />
          <JobText title="דרישות" text={state.job.requirements} />
          <JobText title="הטקסט המקורי" text={state.job.postText} />

          {dialog === 'edit' && (
            <JobFormDialog
              title="עריכת משרה"
              initialValues={getJobFormValues(state.job)}
              onSave={(input) => edit(state.job.id, input)}
              onClose={closeDialog}
            />
          )}
          {dialog === 'same-post' && (
            <JobFormDialog
              title="משרה נוספת מאותו פרסום"
              initialValues={getSamePostValues(state.job)}
              withStage
              onSave={async (input) => {
                const job = await createJob(input)
                await navigate(`/jobs/${job.id}`)
              }}
              onClose={closeDialog}
            />
          )}
          {dialog === 'delete' && (
            <DeleteDialog
              title="מחיקת משרה"
              getErrorText={getErrorText}
              onDelete={async () => {
                await deleteJob(state.job.id)
                await navigate('/jobs', { replace: true })
              }}
              onClose={closeDialog}
            >
              למחוק את <bdi>{state.job.role}</bdi> ואת ציר הזמן שלה?
            </DeleteDialog>
          )}
        </>
      )}
    </Stack>
  )
}
