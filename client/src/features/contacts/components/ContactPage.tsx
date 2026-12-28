import { useState } from 'react'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import { useNavigate, useParams } from 'react-router'
import { DeleteDialog } from '../../../shared/components/DeleteDialog.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { Page } from '../../../shared/components/Page.tsx'
import { Related, RelatedList } from '../../../shared/components/RelatedList.tsx'
import { useJobs } from '../../jobs/hooks/useJobs.ts'
import { TaskSection } from '../../tasks/components/TaskSection.tsx'
import { useTasks } from '../../tasks/hooks/useTasks.ts'
import { Timeline } from '../../timeline/components/Timeline.tsx'
import { ContactPublications } from '../../publications/components/ContactPublications.tsx'
import { deleteContact } from '../api/contacts.api.ts'
import { useContact } from '../hooks/useContact.ts'
import { getErrorText } from '../utils/contactErrors.ts'
import { ContactDetails } from './ContactDetails.tsx'
import { ContactFormDialog } from './ContactFormDialog.tsx'
import { ContactJobs } from './ContactJobs.tsx'
import { ContactSummary } from './ContactSummary.tsx'

export function ContactPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { state, retry, refresh, edit } = useContact(id)
  const [dialog, setDialog] = useState<'edit' | 'delete' | null>(null)
  const closeDialog = () => setDialog(null)
  const [addingEvent, setAddingEvent] = useState(false)
  // Grows when the history changes, because the publications show the contact's last event
  const [historyVersion, setHistoryVersion] = useState(0)
  const tasks = useTasks()
  const jobs = useJobs()
  // Grows when something else adds to the timeline, which then loads again
  const [timelineVersion, setTimelineVersion] = useState(0)

  const contact = state.status === 'ready' ? state.contact : null

  return (
    <Page
      kind="contact"
      aside={
        contact && (
          <>
            <ContactDetails contact={contact} />
            {contact.companyId !== null && (
              <RelatedList title="מקושר לאיש הקשר הזה">
                <Related kind="company" relation="החברה" to={`/companies/${contact.companyId}`}>
                  <bdi>{contact.companyName}</bdi>
                </Related>
              </RelatedList>
            )}
          </>
        )
      }
      backTo="/contacts"
      title={contact && <bdi>{contact.name}</bdi>}
      subtitle={contact && <ContactSummary contact={contact} />}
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
          <ContactJobs contactId={state.contact.id} state={jobs.state} onRetry={jobs.retry} />
          <TaskSection
            title="מה לעשות מול איש הקשר הזה"
            owner={{ type: 'contact', id: state.contact.id, name: state.contact.name }}
            onEventAdded={() => {
              setTimelineVersion((version) => version + 1)
              setHistoryVersion((version) => version + 1)
              void refresh()
              void jobs.refresh()
            }}
          />
          <Timeline
            key={`timeline-${timelineVersion}`}
            title="ציר הזמן עם איש הקשר"
            owner={{ type: 'contact', id: state.contact.id }}
            adding={addingEvent}
            onAddingChange={setAddingEvent}
            emptyText="עוד אין כאן כלום. אפשר להוסיף הודעה, שיחה או קורות חיים שנשלחו."
            onChange={() => {
              setHistoryVersion((version) => version + 1)
              // A connection event changes the LinkedIn status
              void refresh()
              // The history holds the events of the jobs, which set their stages
              void jobs.refresh()
            }}
          />
          <ContactPublications
            key={`publications-${historyVersion}`}
            contactId={state.contact.id}
          />

          {dialog === 'edit' && (
            <ContactFormDialog
              contact={state.contact}
              onSave={async (input) => {
                await edit(state.contact.id, input)
                // A new LinkedIn status can be recorded there
                setTimelineVersion((version) => version + 1)
                setHistoryVersion((version) => version + 1)
                // They show the contact's name
                void tasks.refresh()
              }}
              onClose={closeDialog}
            />
          )}
          {dialog === 'delete' && (
            <DeleteDialog
              title="מחיקת איש קשר"
              getErrorText={getErrorText}
              onDelete={async () => {
                await deleteContact(state.contact.id)
                void tasks.refresh()
                await navigate('/contacts', { replace: true })
              }}
              onClose={closeDialog}
            >
              למחוק את <bdi>{state.contact.name}</bdi> ואת ציר הזמן והמשימות שלו? המשרות המקושרות
              יישארו, בלי איש קשר.
            </DeleteDialog>
          )}
        </>
      )}
    </Page>
  )
}
