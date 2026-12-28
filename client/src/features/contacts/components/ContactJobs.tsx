import CircularProgress from '@mui/material/CircularProgress'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import type { CollectionState } from '../../../shared/hooks/useCollection.ts'
import { JobList } from '../../jobs/components/JobList.tsx'
import type { Job } from '../../jobs/types/jobs.types.ts'
import { getErrorText } from '../../jobs/utils/jobErrors.ts'
import { isContactJob, putClosedLast } from '../../jobs/utils/relatedJobs.ts'

interface ContactJobsProps {
  contactId: number
  // All the user's jobs
  state: CollectionState<Job>
  onRetry: () => Promise<void>
}

// The jobs that the contact handles or published
export function ContactJobs({ contactId, state, onRetry }: ContactJobsProps) {
  const jobs =
    state.status === 'ready' ? state.items.filter((job) => isContactJob(job, contactId)) : []

  return (
    <Stack component="section" spacing={2}>
      <Typography variant="h2">המשרות שדרך איש הקשר הזה</Typography>
      {state.status === 'loading' && (
        <CircularProgress aria-label="טוען" sx={{ alignSelf: 'center' }} />
      )}
      {state.status === 'error' && (
        <LoadError
          text={getErrorText(state.error, 'לא הצלחנו לטעון את המשרות.')}
          onRetry={onRetry}
        />
      )}
      {state.status === 'ready' && jobs.length === 0 && (
        <Typography sx={{ color: 'text.secondary' }}>אין משרות שקשורות לאיש הקשר.</Typography>
      )}
      {jobs.length > 0 && <JobList jobs={putClosedLast(jobs)} withThrough={false} />}
    </Stack>
  )
}
