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
import { SearchField } from '../../../shared/components/SearchField.tsx'
import { useListParam } from '../../../shared/hooks/useListParam.ts'
import { matchesSearch, MIN_ITEMS_TO_SEARCH } from '../../../shared/utils/search.ts'
import { useJobs } from '../hooks/useJobs.ts'
import { getErrorText } from '../utils/jobErrors.ts'
import { EMPTY_JOB_FORM } from '../utils/jobForm.ts'
import { isFitFilterValue } from '../utils/jobLabels.ts'
import { isClosed } from '../utils/jobStatus.ts'
import { FitFilter } from './FitFilter.tsx'
import { JobFormDialog } from './JobFormDialog.tsx'
import { JobList } from './JobList.tsx'

export function JobsPage() {
  const navigate = useNavigate()
  const { state, retry, add } = useJobs()
  const [show, setShow] = useListParam('show')
  const showClosed = show === 'closed'
  const [fitParam, setFit] = useListParam('fit')
  const fit = isFitFilterValue(fitParam) ? fitParam : 'all'
  const [search, setSearch] = useListParam('search')
  const [adding, setAdding] = useState(false)

  const allJobs = state.status === 'ready' ? state.items : []
  const jobs = allJobs.filter((job) =>
    matchesSearch(search, [
      job.role,
      job.companyName,
      job.viaCompanyName,
      job.contactName,
      job.location,
    ]),
  )
  const closedCount = jobs.filter(isClosed).length
  const tabJobs = jobs.filter((job) => isClosed(job) === showClosed)
  const shownJobs = tabJobs.filter((job) => fit === 'all' || (job.fit ?? 'none') === fit)

  const addButton = <AddButton label="משרה חדשה" onClick={() => setAdding(true)} />

  return (
    <Page
      title="משרות"
      actions={allJobs.length > 0 && addButton}
      headerFooter={
        allJobs.length > 0 && (
          <Tabs
            aria-label="אילו משרות להציג"
            value={showClosed ? 'closed' : 'active'}
            onChange={(_event, value: 'active' | 'closed') =>
              setShow(value === 'closed' ? value : '')
            }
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
        <LoadError text={getErrorText(state.error, 'לא הצלחנו לטעון את המשרות.')} onRetry={retry} />
      )}

      {state.status === 'ready' && allJobs.length === 0 && (
        <EmptyState
          icon={<WorkOutlinedIcon />}
          title="עוד לא הוספת משרות"
          text="מספיק לרשום את התפקיד. את שאר הפרטים אפשר להשלים אחר כך."
          action={addButton}
        />
      )}

      {(allJobs.length >= MIN_ITEMS_TO_SEARCH || search !== '') && (
        <SearchField label="חיפוש לפי תפקיד, חברה או איש קשר" value={search} onChange={setSearch} />
      )}

      {/* Without any assessment there is nothing to filter by */}
      {allJobs.some((job) => job.fit !== null) && (
        <FitFilter
          jobs={tabJobs}
          value={fit}
          onChange={(value) => setFit(value === 'all' ? '' : value)}
        />
      )}

      {allJobs.length > 0 && shownJobs.length === 0 && (
        <EmptyState
          icon={<WorkOutlinedIcon />}
          title={
            tabJobs.length > 0
              ? 'אין משרות בסינון הזה'
              : search !== ''
                ? 'לא נמצאו משרות'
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
