import { useState } from 'react'
import WorkOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined'
import CircularProgress from '@mui/material/CircularProgress'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import { useNavigate } from 'react-router'
import { AddButton } from '../../../shared/components/AddButton.tsx'
import { EmptyState } from '../../../shared/components/EmptyState.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { Page } from '../../../shared/components/Page.tsx'
import { useJobs } from '../hooks/useJobs.ts'
import { getErrorText } from '../utils/jobErrors.ts'
import { EMPTY_JOB_FORM } from '../utils/jobForm.ts'
import { isClosed } from '../utils/jobStatus.ts'
import { FitFilter, type FitFilterValue } from './FitFilter.tsx'
import { JobFormDialog } from './JobFormDialog.tsx'
import { JobList } from './JobList.tsx'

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

      {shownJobs.length > 0 && <JobList jobs={shownJobs} />}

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
