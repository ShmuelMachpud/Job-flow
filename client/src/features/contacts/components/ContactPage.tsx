import { useState } from 'react'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import { useNavigate, useParams } from 'react-router'
import { DeleteDialog } from '../../../shared/components/DeleteDialog.tsx'
import { FollowUpChip } from '../../../shared/components/FollowUpChip.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { Page } from '../../../shared/components/Page.tsx'
import { Timeline } from '../../timeline/components/Timeline.tsx'
import { ContactPublications } from '../../publications/components/ContactPublications.tsx'
import { deleteContact } from '../api/contacts.api.ts'
import { useContact } from '../hooks/useContact.ts'
import { getErrorText } from '../utils/contactErrors.ts'
import { ContactDetails } from './ContactDetails.tsx'
import { ContactFormDialog } from './ContactFormDialog.tsx'
import { ContactSummary } from './ContactSummary.tsx'

export function ContactPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { state, retry, edit } = useContact(id)
  const [dialog, setDialog] = useState<'edit' | 'delete' | null>(null)
  const closeDialog = () => setDialog(null)
  // Grows when the history changes, because the publications show the contact's last event
  const [historyVersion, setHistoryVersion] = useState(0)

  const contact = state.status === 'ready' ? state.contact : null

  return (
    <Page
      back={{ to: '/contacts', label: 'חזרה לאנשי הקשר' }}
      title={contact && <bdi>{contact.name}</bdi>}
      subtitle={
        contact && (
          <>
            <ContactSummary contact={contact} />
            {contact.followUpDate && (
              <Box sx={{ mt: 1.5 }}>
                <FollowUpChip date={contact.followUpDate} />
              </Box>
            )}
          </>
        )
      }
      actions={
        contact && (
          <>
            <Button
              variant="outlined"
              startIcon={<EditOutlinedIcon />}
              onClick={() => setDialog('edit')}
            >
              עריכה
            </Button>
            <Button
              color="inherit"
              startIcon={<DeleteOutlinedIcon />}
              onClick={() => setDialog('delete')}
            >
              מחיקה
            </Button>
          </>
        )
      }
    >
      {state.status === 'loading' && (
        <CircularProgress aria-label="טוען" sx={{ alignSelf: 'center' }} />
      )}

      {state.status === 'error' && (
        <LoadError
          text={getErrorText(state.error, 'לא הצלחנו לטעון את איש הקשר.')}
          onRetry={retry}
        />
      )}

      {state.status === 'ready' && (
        <>
          <ContactDetails contact={state.contact} />
          <Timeline
            owner={{ type: 'contact', id: state.contact.id }}
            title="היסטוריה"
            addLabel="הוספה"
            emptyText="עוד אין כאן כלום. אפשר לרשום הודעה, שיחה או קורות חיים שנשלחו."
            onChange={() => setHistoryVersion((version) => version + 1)}
          />
          <ContactPublications key={historyVersion} contactId={state.contact.id} />

          {dialog === 'edit' && (
            <ContactFormDialog
              contact={state.contact}
              onSave={(input) => edit(state.contact.id, input)}
              onClose={closeDialog}
            />
          )}
          {dialog === 'delete' && (
            <DeleteDialog
              title="מחיקת איש קשר"
              getErrorText={getErrorText}
              onDelete={async () => {
                await deleteContact(state.contact.id)
                await navigate('/contacts', { replace: true })
              }}
              onClose={closeDialog}
            >
              למחוק את <bdi>{state.contact.name}</bdi> ואת ההיסטוריה שלו? המשרות
              המקושרות יישארו, בלי איש קשר.
            </DeleteDialog>
          )}
        </>
      )}
    </Page>
  )
}
