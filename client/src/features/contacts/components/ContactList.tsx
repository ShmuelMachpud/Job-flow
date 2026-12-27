import Box from '@mui/material/Box'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Paper from '@mui/material/Paper'
import { Link } from 'react-router'
import { Monogram } from '../../../shared/components/Monogram.tsx'
import { TaskDateChip } from '../../tasks/components/TaskDateChip.tsx'
import type { Contact } from '../types/contacts.types.ts'
import { ContactSummary } from './ContactSummary.tsx'

interface ContactListProps {
  contacts: Contact[]
  hideCompany?: boolean
}

// Each row opens the contact's page
export function ContactList({ contacts, hideCompany }: ContactListProps) {
  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
      <List disablePadding>
        {contacts.map((contact, index) => (
          <ListItem key={contact.id} disablePadding divider={index < contacts.length - 1}>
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
                  secondary={<ContactSummary contact={contact} hideCompany={hideCompany} />}
                  sx={{ m: 0, minWidth: 0, overflowWrap: 'anywhere' }}
                />
                {contact.nextTaskDate && <TaskDateChip date={contact.nextTaskDate} withTitle />}
              </Box>
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Paper>
  )
}
