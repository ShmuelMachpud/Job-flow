import { useState } from 'react'
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined'
import CircularProgress from '@mui/material/CircularProgress'
import { AddButton } from '../../../shared/components/AddButton.tsx'
import { EmptyState } from '../../../shared/components/EmptyState.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { Page } from '../../../shared/components/Page.tsx'
import { useContacts } from '../hooks/useContacts.ts'
import { getErrorText } from '../utils/contactErrors.ts'
import { ContactFormDialog } from './ContactFormDialog.tsx'
import { ContactList } from './ContactList.tsx'

export function ContactsPage() {
  const { state, retry, add } = useContacts()
  const [adding, setAdding] = useState(false)

  const addButton = <AddButton label="איש קשר חדש" onClick={() => setAdding(true)} />

  return (
    <Page
      title="אנשי קשר"
      actions={state.status === 'ready' && state.items.length > 0 && addButton}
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

      {state.status === 'ready' && state.items.length > 0 && (
        <ContactList contacts={state.items} />
      )}

      {adding && (
        <ContactFormDialog contact={null} onSave={add} onClose={() => setAdding(false)} />
      )}
    </Page>
  )
}
