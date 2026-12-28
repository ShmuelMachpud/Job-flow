import { useTasks } from '../../tasks/hooks/useTasks.ts'
import { EventFormDialog } from '../../timeline/components/EventFormDialog.tsx'
import { useTimeline } from '../../timeline/hooks/useTimeline.ts'
import { getNextEvents } from '../../timeline/utils/nextEvents.ts'
import { getReadyCv } from '../../timeline/utils/readyCv.ts'
import type { Job } from '../types/jobs.types.ts'
import { getThroughName } from '../utils/jobTable.ts'

interface JobEventDialogProps {
  job: Job
  onSaved: () => void
  onClose: () => void
}

// Adds an update to a job from a list, without opening the job's page
export function JobEventDialog({ job, onSaved, onClose }: JobEventDialogProps) {
  const { state, add } = useTimeline({ type: 'job', id: job.id })
  const tasks = useTasks()

  // The form starts with the CV that is ready, which is in the timeline
  if (state.status === 'loading') return null

  return (
    <EventFormDialog
      title={`עדכון חדש: ${job.role}`}
      ownerType="job"
      event={null}
      submission={job}
      recipient={getThroughName(job)}
      readyCv={state.status === 'ready' ? getReadyCv(state.items) : null}
      withConnection={job.contactId !== null}
      likelyTypes={getNextEvents(job.stage)}
      openTaskCount={
        tasks.state.status === 'ready'
          ? tasks.state.items.filter((task) => task.jobId === job.id && task.doneDate === null)
              .length
          : 0
      }
      onSave={async (input) => {
        await add(input)
        // One that closes the job can finish its tasks
        void tasks.refresh()
        onSaved()
      }}
      onClose={onClose}
    />
  )
}
