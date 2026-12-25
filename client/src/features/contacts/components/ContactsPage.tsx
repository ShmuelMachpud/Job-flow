import { useState } from 'react'
import CircularProgress from '@mui/material/CircularProgress'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Link } from 'react-router'
import { FollowUpChip } from '../../../shared/components/FollowUpChip.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { PageHeader } from '../../../shared/components/PageHeader.tsx'
import { useContacts } from '../hooks/useContacts.ts'
import { getErrorText } from '../utils/contactErrors.ts'
import { ContactFormDialog } from './ContactFormDialog.tsx'
import { ContactSummary } from './ContactSummary.tsx'

export function ContactsPage() {
  const { state, retry, add } = useContacts()
  const [adding, setAdding] = useState(false)

  return (
    <Stack spacing={3}>
      <PageHeader
        title="אנשי קשר"
        onAdd={state.status === 'ready' ? () => setAdding(true) : undefined}
      />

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
        <Typography sx={{ color: 'text.secondary' }}>עוד לא הוספת אנשי קשר.</Typography>
      )}

      {state.status === 'ready' && state.items.length > 0 && (
        <Paper variant="outlined">
          <List disablePadding>
            {state.items.map((contact, index) => (
              <ListItem
                key={contact.id}
                disablePadding
                divider={index < state.items.length - 1}
              >
                <ListItemButton component={Link} to={`/contacts/${contact.id}`} sx={{ gap: 2 }}>
                  <ListItemText
                    primary={<bdi>{contact.name}</bdi>}
                    secondary={<ContactSummary contact={contact} />}
                    sx={{ minWidth: 0, overflowWrap: 'anywhere' }}
                  />
                  {contact.followUpDate && <FollowUpChip date={contact.followUpDate} />}
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Paper>
      )}

      {adding && (
        <ContactFormDialog contact={null} onSave={add} onClose={() => setAdding(false)} />
      )}
    </Stack>
  )
}
