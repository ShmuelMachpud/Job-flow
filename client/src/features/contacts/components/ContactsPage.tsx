import { useState } from 'react'
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Paper from '@mui/material/Paper'
import { Link } from 'react-router'
import { AddButton } from '../../../shared/components/AddButton.tsx'
import { EmptyState } from '../../../shared/components/EmptyState.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { Monogram } from '../../../shared/components/Monogram.tsx'
import { Page } from '../../../shared/components/Page.tsx'
import { TaskDateChip } from '../../tasks/components/TaskDateChip.tsx'
import { useContacts } from '../hooks/useContacts.ts'
import { getErrorText } from '../utils/contactErrors.ts'
import { ContactFormDialog } from './ContactFormDialog.tsx'
import { ContactSummary } from './ContactSummary.tsx'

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
        <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
          <List disablePadding>
            {state.items.map((contact, index) => (
              <ListItem
                key={contact.id}
                disablePadding
                divider={index < state.items.length - 1}
              >
                <ListItemButton
                  component={Link}
                  to={`/contacts/${contact.id}`}
                  sx={{ gap: 2, py: 1.5 }}
                >
                  <Monogram name={contact.name} round />
                  <Box
                    sx={{
                      flexGrow: 1,
                      minWidth: 0,
                      display: 'flex',
                      flexDirection: { xs: 'column', sm: 'row' },
                      alignItems: { xs: 'flex-start', sm: 'center' },
                      columnGap: 2,
                      rowGap: 1,
                    }}
                  >
                    <ListItemText
                      primary={<bdi>{contact.name}</bdi>}
                      secondary={<ContactSummary contact={contact} />}
                      sx={{ m: 0, minWidth: 0, overflowWrap: 'anywhere' }}
                    />
                    {contact.nextTaskDate && <TaskDateChip date={contact.nextTaskDate} withTitle />}
                  </Box>
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Paper>
      )}

      {adding && (
        <ContactFormDialog contact={null} onSave={add} onClose={() => setAdding(false)} />
      )}
    </Page>
  )
}
