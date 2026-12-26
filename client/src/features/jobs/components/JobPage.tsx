import { useState } from 'react'
import AddIcon from '@mui/icons-material/Add'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Stack from '@mui/material/Stack'
import { useNavigate, useParams } from 'react-router'
import { DeleteDialog } from '../../../shared/components/DeleteDialog.tsx'
import { FollowUpChip } from '../../../shared/components/FollowUpChip.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { Page } from '../../../shared/components/Page.tsx'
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
import { StageRoute } from './StageRoute.tsx'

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

  const job = state.status === 'ready' ? state.job : null

  return (
    <Page
      back={{ to: '/jobs', label: 'חזרה למשרות' }}
      title={job && <bdi>{job.role}</bdi>}
      subtitle={
        job && (
          <>
            <JobSummary job={job} />
            <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1, mt: 1.5 }}>
              <StageChip job={job} />
              {job.followUpDate && !isClosed(job) && <FollowUpChip date={job.followUpDate} />}
            </Stack>
          </>
        )
      }
      actions={
        job && (
          <>
            <Button
              variant="outlined"
              startIcon={<EditOutlinedIcon />}
              onClick={() => setDialog('edit')}
            >
              עריכה
            </Button>
            <Button
              color="inherit"
              startIcon={<DeleteOutlinedIcon />}
              onClick={() => setDialog('delete')}
            >
              מחיקה
            </Button>
          </>
        )
      }
      bandFooter={
        job &&
        !isClosed(job) && (
          <Box sx={{ pb: 3 }}>
            <StageRoute job={job} labeled />
          </Box>
        )
      }
    >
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
          <JobDetails job={state.job} />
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
          <Button
            startIcon={<AddIcon />}
            onClick={() => setDialog('same-post')}
            sx={{ alignSelf: 'flex-start' }}
          >
            משרה נוספת מאותו פרסום
          </Button>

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
    </Page>
  )
}
