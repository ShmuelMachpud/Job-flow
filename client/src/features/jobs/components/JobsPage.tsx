import { useState } from 'react'
import WorkOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined'
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Snackbar from '@mui/material/Snackbar'
import { useNavigate } from 'react-router'
import { AddButton } from '../../../shared/components/AddButton.tsx'
import { EmptyState } from '../../../shared/components/EmptyState.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { Page } from '../../../shared/components/Page.tsx'
import { SearchField } from '../../../shared/components/SearchField.tsx'
import { useListParam } from '../../../shared/hooks/useListParam.ts'
import { matchesSearch, MIN_ITEMS_TO_SEARCH } from '../../../shared/utils/search.ts'
import { useJobFilters } from '../hooks/useJobFilters.ts'
import { useJobs } from '../hooks/useJobs.ts'
import { getErrorText } from '../utils/jobErrors.ts'
import { EMPTY_JOB_FORM } from '../utils/jobForm.ts'
import type { Job } from '../types/jobs.types.ts'
import { isClosed } from '../utils/jobStatus.ts'
import { JobEventDialog } from './JobEventDialog.tsx'
import { JobFilters } from './JobFilters.tsx'
import { JobFormDialog } from './JobFormDialog.tsx'
import { JobList } from './JobList.tsx'
import { JobsTable } from './JobsTable.tsx'
import { StageFilterChips } from './StageFilterChips.tsx'

export function JobsPage() {
  const navigate = useNavigate()
  const { state, retry, refresh, add } = useJobs()
  const [show, setShow] = useListParam('show')
  const showClosed = show === 'closed'
  const filters = useJobFilters()
  const [search, setSearch] = useListParam('search')
  const [adding, setAdding] = useState(false)
  const [updating, setUpdating] = useState<Job | null>(null)
  const [message, setMessage] = useState('')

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
  const otherCount = jobs.filter((job) => isClosed(job) !== showClosed).length
  const listJobs = jobs.filter((job) => isClosed(job) === showClosed)
  const shownJobs = filters.apply(listJobs)

  const switchList = () => {
    setShow(showClosed ? '' : 'closed')
    // The two lists have different stages
    filters.setStage('all')
    window.scrollTo(0, 0)
  }

  const addButton = <AddButton label="משרה חדשה" onClick={() => setAdding(true)} />

  return (
    <Page
      kind="job"
      title={showClosed ? 'משרות סגורות' : 'משרות'}
      subtitle={
        showClosed
          ? 'משרות שנגמרו: דחייה, בלי תשובה או לא רלוונטיות'
          : 'המשרות הפעילות שלך: מתי שלחת, דרך מי ומה הלאה'
      }
      subtitleOnPhone={false}
      actions={allJobs.length > 0 && !showClosed && addButton}
      headerFooter={
        showClosed && (
          <Button startIcon={<WorkOutlinedIcon />} onClick={switchList}>
            {`חזרה למשרות הפעילות (${otherCount})`}
          </Button>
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

      {allJobs.length > 0 && <JobFilters jobs={listJobs} allJobs={allJobs} filters={filters} />}

      {listJobs.length > 0 && (
        <StageFilterChips
          jobs={filters.applyAllButStage(listJobs)}
          labels={filters.getStageLabels(listJobs)}
          value={filters.stage}
          onChange={filters.setStage}
        />
      )}

      {allJobs.length > 0 && shownJobs.length === 0 && (
        <EmptyState
          icon={<WorkOutlinedIcon />}
          title={
            listJobs.length > 0
              ? 'אין משרות בסינון הזה'
              : search !== ''
                ? 'לא נמצאו משרות'
                : showClosed
                  ? 'אין משרות סגורות'
                  : 'אין משרות פעילות'
          }
        />
      )}

      {shownJobs.length > 0 && (
        <>
          <Box sx={{ display: { xs: 'none', md: 'block' } }}>
            <JobsTable
              jobs={shownJobs}
              sort={filters.sort}
              onSort={filters.toggleSort}
              onUpdate={setUpdating}
            />
          </Box>
          <Box sx={{ display: { md: 'none' } }}>
            <JobList jobs={shownJobs} onUpdate={setUpdating} />
          </Box>
        </>
      )}

      {!showClosed && otherCount > 0 && (
        <Button
          startIcon={<ArchiveOutlinedIcon />}
          onClick={switchList}
          sx={{ alignSelf: 'flex-start' }}
        >
          {`משרות סגורות (${otherCount})`}
        </Button>
      )}

      {updating && (
        <JobEventDialog
          job={updating}
          onSaved={() => {
            setMessage(`העדכון נשמר: ${updating.role}`)
            void refresh()
          }}
          onClose={() => setUpdating(null)}
        />
      )}

      <Snackbar
        open={message !== ''}
        message={message}
        autoHideDuration={4000}
        onClose={() => setMessage('')}
        // Above the navigation at the bottom of a phone
        sx={{ bottom: { xs: 88, md: 24 } }}
      />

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
