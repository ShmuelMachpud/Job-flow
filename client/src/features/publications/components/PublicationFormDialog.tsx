import { useState } from 'react'
import TextField from '@mui/material/TextField'
import { FormDialog } from '../../../shared/components/FormDialog.tsx'
import { PickerField, type PickedItem } from '../../../shared/components/PickerField.tsx'
import { SelectField } from '../../../shared/components/SelectField.tsx'
import { normalizeUrl } from '../../../shared/utils/url.ts'
import { ContactFormDialog } from '../../contacts/components/ContactFormDialog.tsx'
import { useContacts } from '../../contacts/hooks/useContacts.ts'
import { usePlatforms } from '../../platforms/hooks/usePlatforms.ts'
import type {
  NewPublicationInput,
  Publication,
  PublicationType,
  Publisher,
} from '../types/publications.types.ts'
import { getErrorText } from '../utils/publicationErrors.ts'
import { getPublisher, toPublisherInput } from '../utils/publisher.ts'
import { PublicationTypeField } from './PublicationTypeField.tsx'
import { PublisherField } from './PublisherField.tsx'

interface PublicationFormDialogProps {
  // The publication to edit, or null to add a new one
  publication: Publication | null
  platform: PickedItem
  onSave: (input: NewPublicationInput) => Promise<unknown>
  onClose: () => void
}

function getOwnContact(publication: Publication | null): PickedItem | null {
  return publication?.contacts.find(({ id }) => id === publication.contactId) ?? null
}

export function PublicationFormDialog({
  publication,
  platform,
  onSave,
  onClose,
}: PublicationFormDialogProps) {
  const contacts = useContacts()
  const platforms = usePlatforms()
  const [newContact, setNewContact] = useState<{
    field: 'publisher' | 'contact'
    name: string
  } | null>(null)

  const [platformId, setPlatformId] = useState(String(platform.id))
  const [text, setText] = useState(publication?.text ?? '')
  const [url, setUrl] = useState(publication?.url ?? '')
  const [urlInvalid, setUrlInvalid] = useState(false)
  const [publisher, setPublisher] = useState(() => publication && getPublisher(publication))
  const [publishedDate, setPublishedDate] = useState(publication?.publishedDate ?? '')
  const [contact, setContact] = useState(() => getOwnContact(publication))

  // Only for a new publication: later, jobs are added from its page
  const [type, setType] = useState<PublicationType>('job')
  const [role, setRole] = useState('')
  const jobRole = publication === null && type === 'job' ? role.trim() : null

  // The contact is the publisher until the user picks someone else
  const changePublisher = (next: Publisher | null) => {
    if (contact === null || contact.id === publisher?.id) {
      setContact(next !== null && next.id !== null ? next : null)
    }
    setPublisher(next)
  }

  const platformItems = platforms.state.status === 'ready' ? platforms.state.items : [platform]
  const platformLabels = Object.fromEntries(platformItems.map(({ id, name }) => [id, name]))

  const handleSubmit = async () => {
    const typedUrl = url.trim()
    const normalizedUrl = typedUrl ? normalizeUrl(typedUrl) : null
    if (typedUrl && !normalizedUrl) {
      setUrlInvalid(true)
      return false
    }
    await onSave({
      platformId: Number(platformId),
      url: normalizedUrl,
      text: text.trim() || null,
      ...toPublisherInput(publisher),
      publishedDate: publishedDate || null,
      contactId: contact?.id ?? null,
      notRelevant: publication?.notRelevant ?? false,
      jobRole,
    })
    return true
  }

  return (
    <>
      <FormDialog
        title={publication ? 'עריכת פרסום' : 'פרסום חדש'}
        // One of them is enough to recognize a new publication later
        canSave={
          publication !== null ||
          (jobRole !== '' && (publisher !== null || text.trim() !== '' || url.trim() !== ''))
        }
        getErrorText={getErrorText}
        onSubmit={handleSubmit}
        onClose={onClose}
      >
        <TextField
          label="הטקסט המקורי"
          value={text}
          onChange={(event) => setText(event.target.value)}
          multiline
          minRows={3}
          maxRows={8}
          autoFocus
          slotProps={{ htmlInput: { dir: 'auto', maxLength: 10000 } }}
        />
        {publication === null && (
          <PublicationTypeField
            type={type}
            role={role}
            onTypeChange={setType}
            onRoleChange={setRole}
          />
        )}
        <TextField
          label="קישור"
          value={url}
          onChange={(event) => {
            setUrl(event.target.value)
            setUrlInvalid(false)
          }}
          error={urlInvalid}
          helperText={urlInvalid ? 'הקישור לא תקין' : undefined}
          slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'url', maxLength: 1900 } }}
        />
        <PublisherField
          value={publisher}
          contacts={contacts.state}
          onChange={changePublisher}
          onAddContact={(name) => setNewContact({ field: 'publisher', name })}
        />
        <TextField
          label="תאריך פרסום"
          type="date"
          value={publishedDate}
          onChange={(event) => setPublishedDate(event.target.value)}
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: '2999-12-31' } }}
        />
        <PickerField
          label="איש קשר"
          value={contact}
          items={contacts.state}
          addLabel="הוספת איש קשר"
          loadErrorText="לא הצלחנו לטעון את אנשי הקשר"
          allowSameName
          getDetail={(item) => item.companyName}
          onChange={setContact}
          onAdd={(name) => setNewContact({ field: 'contact', name })}
        />
        {publication && (
          <SelectField
            label="פלטפורמה"
            value={platformId}
            labels={platformLabels}
            onChange={setPlatformId}
          />
        )}
      </FormDialog>
      {/* Outside the form, because React passes a submit in a dialog up to the form around it */}
      {newContact && (
        <ContactFormDialog
          contact={null}
          initialName={newContact.name}
          onSave={async (input) => {
            const added = await contacts.add(input)
            if (newContact.field === 'publisher') changePublisher(added)
            else setContact(added)
          }}
          onClose={() => setNewContact(null)}
        />
      )}
    </>
  )
}
