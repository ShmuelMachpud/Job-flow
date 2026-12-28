import { useState } from 'react'
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import { AddButton } from '../../../shared/components/AddButton.tsx'
import { EmptyState } from '../../../shared/components/EmptyState.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { Page } from '../../../shared/components/Page.tsx'
import { SearchField } from '../../../shared/components/SearchField.tsx'
import { useListParam } from '../../../shared/hooks/useListParam.ts'
import { parseSort, toggleSort, toSortText } from '../../../shared/utils/sort.ts'
import { matchesSearch, MIN_ITEMS_TO_SEARCH } from '../../../shared/utils/search.ts'
import { useJobs } from '../../jobs/hooks/useJobs.ts'
import { PeopleTabs } from '../../navigation/components/PeopleTabs.tsx'
import { useContacts } from '../hooks/useContacts.ts'
import { getErrorText } from '../utils/contactErrors.ts'
import { CONTACT_SORT_KEYS, DEFAULT_CONTACT_SORT, sortContacts } from '../utils/contactSort.ts'
import { ContactFormDialog } from './ContactFormDialog.tsx'
import { ContactList } from './ContactList.tsx'
import { ContactsTable } from './ContactsTable.tsx'

export function ContactsPage() {
  const { state, retry, add } = useContacts()
  const [adding, setAdding] = useState(false)

  const [search, setSearch] = useListParam('search')
  const [sortParam, setSort] = useListParam('sort')
  const sort = parseSort(sortParam, CONTACT_SORT_KEYS, DEFAULT_CONTACT_SORT)
  const jobs = useJobs()
  const all = state.status === 'ready' ? state.items : []
  const shown = all.filter((item) =>
    matchesSearch(search, [item.name, item.companyName, item.jobTitle]),
  )

  const addButton = <AddButton label="איש קשר חדש" onClick={() => setAdding(true)} />

  return (
    <Page
      kind="contact"
      title="אנשים וחברות"
      subtitle="מי מטפל במשרות שלך, ומאיזו חברה"
      subtitleOnPhone={false}
      actions={all.length > 0 && addButton}
      headerFooter={<PeopleTabs value="contacts" />}
    >
      {state.status === 'loading' && (
        <CircularProgress aria-label="טוען" sx={{ alignSelf: 'center' }} />
      )}

      {state.status === 'error' && (
        <LoadError
          text={getErrorText(state.error, 'לא הצלחנו לטעון את אנשי הקשר.')}
          onRetry={retry}
        />
      )}

      {state.status === 'ready' && state.items.length === 0 && (
        <EmptyState
          icon={<PeopleOutlinedIcon />}
          title="עוד לא הוספת אנשי קשר"
          text="מגייסים, מנהלים מגייסים ומכרים, עם כל מה שדיברתם."
          action={addButton}
        />
      )}

      {(all.length >= MIN_ITEMS_TO_SEARCH || search !== '') && (
        <SearchField label="חיפוש לפי שם, חברה או תפקיד" value={search} onChange={setSearch} />
      )}

      {all.length > 0 && shown.length === 0 && (
        <EmptyState icon={<PeopleOutlinedIcon />} title="לא נמצאו אנשי קשר" />
      )}

      {shown.length > 0 && (
        <>
          <Box sx={{ display: { xs: 'none', md: 'block' } }}>
            <ContactsTable
              contacts={sortContacts(shown, sort)}
              jobs={jobs.state.status === 'ready' ? jobs.state.items : []}
              sort={sort}
              onSort={(key) => setSort(toSortText(toggleSort(sort, key)))}
            />
          </Box>
          <Box sx={{ display: { md: 'none' } }}>
            <ContactList contacts={shown} />
          </Box>
        </>
      )}

      {adding && <ContactFormDialog contact={null} onSave={add} onClose={() => setAdding(false)} />}
    </Page>
  )
}
