import { useState } from 'react'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Link, useNavigate, useParams } from 'react-router'
import { DeleteDialog } from '../../../shared/components/DeleteDialog.tsx'
import { FollowUpChip } from '../../../shared/components/FollowUpChip.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { Timeline } from '../../timeline/components/Timeline.tsx'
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

  return (
    <Stack spacing={3}>
      <Button component={Link} to="/contacts" size="small" sx={{ alignSelf: 'flex-start' }}>
        חזרה לאנשי הקשר
      </Button>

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
          <Stack
            direction="row"
            spacing={2}
            sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}
          >
            <Stack spacing={1} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
              <Typography variant="h4" component="h1">
                <bdi>{state.contact.name}</bdi>
              </Typography>
              <Typography sx={{ color: 'text.secondary' }}>
                <ContactSummary contact={state.contact} />
              </Typography>
              {state.contact.followUpDate && (
                <div>
                  <FollowUpChip date={state.contact.followUpDate} />
                </div>
              )}
            </Stack>
            <Stack direction="row" sx={{ flexShrink: 0 }}>
              <Button onClick={() => setDialog('edit')}>עריכה</Button>
              <Button color="error" onClick={() => setDialog('delete')}>
                מחיקה
              </Button>
            </Stack>
          </Stack>

          <ContactDetails contact={state.contact} />
          <Timeline
            owner={{ type: 'contact', id: state.contact.id }}
            title="היסטוריה"
            addLabel="הוספה"
            emptyText="עוד אין כאן כלום. אפשר לרשום הודעה, שיחה או קורות חיים שנשלחו."
          />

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
    </Stack>
  )
}
