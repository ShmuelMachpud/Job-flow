import { useState } from 'react'
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined'
import CircularProgress from '@mui/material/CircularProgress'
import { AddButton } from '../../../shared/components/AddButton.tsx'
import { EmptyState } from '../../../shared/components/EmptyState.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { Page } from '../../../shared/components/Page.tsx'
import { SearchField } from '../../../shared/components/SearchField.tsx'
import { useListParam } from '../../../shared/hooks/useListParam.ts'
import { matchesSearch, MIN_ITEMS_TO_SEARCH } from '../../../shared/utils/search.ts'
import { PeopleTabs } from '../../navigation/components/PeopleTabs.tsx'
import { useContacts } from '../hooks/useContacts.ts'
import { getErrorText } from '../utils/contactErrors.ts'
import { ContactFormDialog } from './ContactFormDialog.tsx'
import { ContactList } from './ContactList.tsx'

export function ContactsPage() {
  const { state, retry, add } = useContacts()
  const [adding, setAdding] = useState(false)

  const [search, setSearch] = useListParam('search')
  const all = state.status === 'ready' ? state.items : []
  const shown = all.filter((item) =>
    matchesSearch(search, [item.name, item.companyName, item.jobTitle]),
  )

  const addButton = <AddButton label="איש קשר חדש" onClick={() => setAdding(true)} />

  return (
    <Page
      title="אנשים וחברות"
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

      {shown.length > 0 && <ContactList contacts={shown} />}

      {adding && <ContactFormDialog contact={null} onSave={add} onClose={() => setAdding(false)} />}
    </Page>
  )
}
