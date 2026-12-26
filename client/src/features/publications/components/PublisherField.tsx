import { PickerField } from '../../../shared/components/PickerField.tsx'
import type { CollectionState } from '../../../shared/hooks/useCollection.ts'
import type { Contact } from '../../contacts/types/contacts.types.ts'
import type { Publisher } from '../types/publications.types.ts'

interface PublisherFieldProps {
  value: Publisher | null
  contacts: CollectionState<Contact>
  small?: boolean
  onChange: (publisher: Publisher | null) => void
  onAddContact: (name: string) => void
}

export function PublisherField({
  value,
  contacts,
  small = false,
  onChange,
  onAddContact,
}: PublisherFieldProps) {
  return (
    <PickerField
      label="פורסם על ידי"
      value={value}
      items={contacts}
      addLabel="הוספת איש קשר"
      loadErrorText="לא הצלחנו לטעון את אנשי הקשר"
      allowSameName
      small={small}
      getDetail={(contact) => contact.companyName}
      onChange={onChange}
      onAdd={onAddContact}
      nameOption={{ label: 'עמוד או קבוצה', onPick: onChange }}
    />
  )
}
