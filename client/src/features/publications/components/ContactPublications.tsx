import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { usePublications } from '../hooks/usePublications.ts'
import { PublicationCard } from './PublicationCard.tsx'

// The publications that led to a contact, directly or through a job. Shows nothing when there are none.
export function ContactPublications({ contactId }: { contactId: number }) {
  const { state } = usePublications()
  if (state.status !== 'ready') return null

  const publications = state.items.filter(({ contacts }) =>
    contacts.some((contact) => contact.id === contactId),
  )
  if (publications.length === 0) return null

  return (
    <Stack component="section" spacing={2}>
      <Typography variant="h2">הפרסומים שהובילו לכאן</Typography>
      {publications.map((publication) => (
        <PublicationCard key={publication.id} publication={publication} />
      ))}
    </Stack>
  )
}
