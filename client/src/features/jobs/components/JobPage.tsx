import { useState } from 'react'
import AddIcon from '@mui/icons-material/Add'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Stack from '@mui/material/Stack'
import { useNavigate, useParams } from 'react-router'
import { AddButton } from '../../../shared/components/AddButton.tsx'
import { DeleteDialog } from '../../../shared/components/DeleteDialog.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { LongText } from '../../../shared/components/LongText.tsx'
import { Page } from '../../../shared/components/Page.tsx'
import { TaskSection } from '../../tasks/components/TaskSection.tsx'
import { useTasks } from '../../tasks/hooks/useTasks.ts'
import { Timeline } from '../../timeline/components/Timeline.tsx'
import { getNextEvents } from '../../timeline/utils/nextEvents.ts'
import { createJob, deleteJob } from '../api/jobs.api.ts'
import { useJob } from '../hooks/useJob.ts'
import { getErrorText } from '../utils/jobErrors.ts'
import { getJobFormValues, getSamePublicationValues } from '../utils/jobForm.ts'
import { isClosed } from '../utils/jobStatus.ts'
import { JobDetails } from './JobDetails.tsx'
import { JobFormDialog } from './JobFormDialog.tsx'
import { JobRelated } from './JobRelated.tsx'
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
  const [addingEvent, setAddingEvent] = useState(false)
  // Grows when a task is recorded in the timeline, which then loads again
  const [timelineVersion, setTimelineVersion] = useState(0)

  const job = state.status === 'ready' ? state.job : null
  const openTaskCount =
    tasks.state.status === 'ready' && job
      ? tasks.state.items.filter((task) => task.jobId === job.id && task.doneDate === null).length
      : 0

  return (
    <Page
      kind="job"
      aside={
        job && (
          <>
            <JobRelated job={job} />
            <JobDetails job={job} />
          </>
        )
      }
      backTo="/jobs"
      title={job && <bdi>{job.role}</bdi>}
      subtitle={
        job && (
          <>
            <JobSummary job={job} />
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
        job && (
          <Stack spacing={2} sx={{ pt: 1 }}>
            {!isClosed(job) && <StageRoute job={job} labeled />}
            <Box>
              <AddButton label="עדכון חדש" onClick={() => setAddingEvent(true)} />
            </Box>
          </Stack>
        )
      }
    >
      {state.status === 'loading' && (
        <CircularProgress aria-label="טוען" sx={{ alignSelf: 'center' }} />
      )}

      {state.status === 'error' && (
        <LoadError text={getErrorText(state.error, 'לא הצלחנו לטעון את המשרה.')} onRetry={retry} />
      )}

      {state.status === 'ready' && (
        <>
          <TaskSection
            title="מה לעשות במשרה הזאת"
            owner={{ type: 'job', id: state.job.id, name: state.job.role }}
            onEventAdded={() => {
              setTimelineVersion((version) => version + 1)
              void refresh()
            }}
          />
          <Timeline
            key={timelineVersion}
            title="ציר הזמן של המשרה"
            owner={{ type: 'job', id: state.job.id }}
            // The button is at the top of the page, next to the stage
            withAddButton={false}
            adding={addingEvent}
            onAddingChange={setAddingEvent}
            likelyTypes={getNextEvents(state.job.stage)}
            openTaskCount={openTaskCount}
            emptyText='עוד אין כאן כלום. ב"עדכון חדש" מוסיפים כל מה שקרה, והשלב מתעדכן לבד.'
            submission={state.job}
            // The publisher, when the job has no contact
            recipient={state.job.contactName ?? state.job.publishedBy}
            withConnection={state.job.contactId !== null}
            onChange={() => {
              void refresh()
              // One that closes the job can finish its tasks
              void tasks.refresh()
            }}
          />

          <LongText title="הערות" text={state.job.notes} />
          <LongText title="דרישות" text={state.job.requirements} />
          <LongText title="הטקסט המקורי" text={state.job.postText} />
          {state.job.publicationId !== null && (
            <Button
              startIcon={<AddIcon />}
              onClick={() => setDialog('same-publication')}
              sx={{ alignSelf: 'flex-start' }}
            >
              משרה נוספת מאותו פרסום
            </Button>
          )}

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
