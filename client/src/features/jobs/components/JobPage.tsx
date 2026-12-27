import { useState } from 'react'
import AddIcon from '@mui/icons-material/Add'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import { useNavigate, useParams } from 'react-router'
import { DeleteDialog } from '../../../shared/components/DeleteDialog.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { LongText } from '../../../shared/components/LongText.tsx'
import { Page } from '../../../shared/components/Page.tsx'
import { TaskSection } from '../../tasks/components/TaskSection.tsx'
import { useTasks } from '../../tasks/hooks/useTasks.ts'
import { Timeline } from '../../timeline/components/Timeline.tsx'
import { createJob, deleteJob } from '../api/jobs.api.ts'
import { useJob } from '../hooks/useJob.ts'
import { getErrorText } from '../utils/jobErrors.ts'
import { getJobFormValues, getSamePublicationValues } from '../utils/jobForm.ts'
import { isClosed } from '../utils/jobStatus.ts'
import { JobDetails } from './JobDetails.tsx'
import { JobFormDialog } from './JobFormDialog.tsx'
import { JobSummary } from './JobSummary.tsx'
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
  const [dialog, setDialog] = useState<'edit' | 'same-publication' | 'delete' | null>(null)
  const closeDialog = () => setDialog(null)
  const tasks = useTasks()
  // Grows when a task is recorded in the timeline, which then loads again
  const [timelineVersion, setTimelineVersion] = useState(0)

  const job = state.status === 'ready' ? state.job : null

  return (
    <Page
      back={{ to: '/jobs', label: 'חזרה למשרות' }}
      title={job && <bdi>{job.role}</bdi>}
      subtitle={
        job && (
          <>
            <JobSummary job={job} withLinks />
            <Box sx={{ mt: 1.5 }}>
              <StageChip job={job} />
            </Box>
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
      headerFooter={
        job &&
        !isClosed(job) && (
          <Box sx={{ pt: 1 }}>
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
          <TaskSection
            owner={{ type: 'job', id: state.job.id, name: state.job.role }}
            onEventAdded={() => {
              setTimelineVersion((version) => version + 1)
              void refresh()
            }}
          />
          <Timeline
            key={timelineVersion}
            owner={{ type: 'job', id: state.job.id }}
            title="ציר זמן"
            addLabel="עדכון"
            emptyText="עוד אין כאן כלום. רושמים כאן כל מה שקרה, והשלב מתעדכן בהתאם."
            submission={state.job}
            // The publisher, when the job has no contact
            recipient={state.job.contactName ?? state.job.publishedBy}
            withConnection={state.job.contactId !== null}
            onChange={() => void refresh()}
          />

          <LongText title="הערות" text={state.job.notes} />
          <LongText title="דרישות" text={state.job.requirements} />
          <LongText title="הטקסט המקורי" text={state.job.postText} />
          <Button
            startIcon={<AddIcon />}
            onClick={() => setDialog('same-publication')}
            sx={{ alignSelf: 'flex-start' }}
          >
            משרה נוספת מאותו פרסום
          </Button>

          {dialog === 'edit' && (
            <JobFormDialog
              title="עריכת משרה"
              initialValues={getJobFormValues(state.job)}
              onSave={async (input) => {
                await edit(state.job.id, input)
                // It shows the contact's connection too
                setTimelineVersion((version) => version + 1)
                // They show the job's name and contact
                void tasks.refresh()
              }}
              onClose={closeDialog}
            />
          )}
          {dialog === 'same-publication' && (
            <JobFormDialog
              title="משרה נוספת מאותו פרסום"
              initialValues={getSamePublicationValues(state.job)}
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
                void tasks.refresh()
                await navigate('/jobs', { replace: true })
              }}
              onClose={closeDialog}
            >
              למחוק את <bdi>{state.job.role}</bdi> ואת ציר הזמן והמשימות שלה?
            </DeleteDialog>
          )}
        </>
      )}
    </Page>
  )
}
