import { useState } from 'react'
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Snackbar from '@mui/material/Snackbar'
import { AddButton } from '../../../shared/components/AddButton.tsx'
import { EmptyState } from '../../../shared/components/EmptyState.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { Page } from '../../../shared/components/Page.tsx'
import { SearchField } from '../../../shared/components/SearchField.tsx'
import { useListParam } from '../../../shared/hooks/useListParam.ts'
import { getToday } from '../../../shared/utils/date.ts'
import { matchesSearch, MIN_ITEMS_TO_SEARCH } from '../../../shared/utils/search.ts'
import { parseSort, toggleSort, toSortText } from '../../../shared/utils/sort.ts'
import { PeopleTabs } from '../../navigation/components/PeopleTabs.tsx'
import { useCompanies } from '../hooks/useCompanies.ts'
import { getErrorText } from '../utils/companyErrors.ts'
import {
  DEFAULT_FOLLOWED_SORT,
  FOLLOWED_SORT_KEYS,
  isFollowed,
  sortFollowed,
  type FollowedCompany,
} from '../utils/followedCompanies.ts'
import { FollowCompanyDialog } from './FollowCompanyDialog.tsx'
import { FollowedCompaniesList } from './FollowedCompaniesList.tsx'
import { FollowedCompaniesTable } from './FollowedCompaniesTable.tsx'

// The companies that have a careers page, starting with those that were not checked for the longest time
export function FollowedCompaniesPage() {
  const { state, retry, add, edit } = useCompanies()
  const [adding, setAdding] = useState(false)
  const [savingId, setSavingId] = useState<number | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  // The company as it was before it was marked, to undo it
  const [marked, setMarked] = useState<FollowedCompany | null>(null)

  const [search, setSearch] = useListParam('search')
  const [sortParam, setSort] = useListParam('sort')
  const sort = parseSort(sortParam, FOLLOWED_SORT_KEYS, DEFAULT_FOLLOWED_SORT)
  const followed = state.status === 'ready' ? state.items.filter(isFollowed) : []
  const shown = sortFollowed(
    followed.filter((company) => matchesSearch(search, [company.name])),
    sort,
  )

  const setCheckedDate = async (company: FollowedCompany, lastCheckedDate: string | null) => {
    const { id, ...input } = company
    setSavingId(id)
    setSaveError(null)
    setMarked(null)
    try {
      await edit(id, { ...input, lastCheckedDate })
      return true
    } catch (err) {
      console.error(err)
      setSaveError(getErrorText(err, 'השמירה נכשלה. אפשר לנסות שוב.'))
      return false
    } finally {
      setSavingId(null)
    }
  }

  // The row moves to the end of the list, so the message says what happened to it
  const check = async (company: FollowedCompany) => {
    if (await setCheckedDate(company, getToday())) setMarked(company)
  }

  const addButton = <AddButton label="חברה למעקב" onClick={() => setAdding(true)} />

  return (
    <Page
      kind="company"
      title="אנשים וחברות"
      subtitle="חברות שמעניינות אותך. מי שלא נבדקה הכי הרבה זמן מופיעה ראשונה"
      subtitleOnPhone={false}
      actions={followed.length > 0 && addButton}
      headerFooter={<PeopleTabs value="followed" />}
    >
      {state.status === 'loading' && (
        <CircularProgress aria-label="טוען" sx={{ alignSelf: 'center' }} />
      )}

      {state.status === 'error' && (
        <LoadError text={getErrorText(state.error, 'לא הצלחנו לטעון את החברות.')} onRetry={retry} />
      )}

      {saveError && <Alert severity="error">{saveError}</Alert>}

      {state.status === 'ready' && followed.length === 0 && (
        <EmptyState
          icon={<BusinessOutlinedIcon />}
          title="עוד אין חברות למעקב"
          text="שומרים חברה עם קישור לדף המשרות שלה, ורואים כאן את מי לא בדקת מזמן."
          action={addButton}
        />
      )}

      {(followed.length >= MIN_ITEMS_TO_SEARCH || search !== '') && (
        <SearchField label="חיפוש לפי שם" value={search} onChange={setSearch} />
      )}

      {followed.length > 0 && shown.length === 0 && (
        <EmptyState icon={<BusinessOutlinedIcon />} title="לא נמצאו חברות" />
      )}

      {shown.length > 0 && (
        <>
          <Box sx={{ display: { xs: 'none', md: 'block' } }}>
            <FollowedCompaniesTable
              companies={shown}
              sort={sort}
              onSort={(key) => setSort(toSortText(toggleSort(sort, key)))}
              savingId={savingId}
              onCheck={(company) => void check(company)}
            />
          </Box>
          <Box sx={{ display: { md: 'none' } }}>
            <FollowedCompaniesList
              companies={shown}
              savingId={savingId}
              onCheck={(company) => void check(company)}
            />
          </Box>
        </>
      )}

      <Snackbar
        key={marked?.id}
        open={marked !== null}
        autoHideDuration={6000}
        onClose={(_event, reason) => {
          if (reason !== 'clickaway') setMarked(null)
        }}
        message={
          <>
            <bdi>{marked?.name}</bdi> סומנה כנבדקה היום
          </>
        }
        action={
          marked && (
            <Button
              color="inherit"
              size="small"
              onClick={() => void setCheckedDate(marked, marked.lastCheckedDate)}
            >
              ביטול
            </Button>
          )
        }
        // Above the navigation on phones
        sx={{ bottom: { xs: 80, md: 24 } }}
      />

      {adding && (
        <FollowCompanyDialog
          companies={state}
          onAdd={add}
          onEdit={edit}
          onClose={() => setAdding(false)}
        />
      )}
    </Page>
  )
}
