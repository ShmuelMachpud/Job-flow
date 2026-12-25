import { useState } from 'react'
import TextField from '@mui/material/TextField'
import { FormDialog } from '../../../shared/components/FormDialog.tsx'
import { getToday } from '../../../shared/utils/date.ts'
import type {
  EventType,
  TimelineEvent,
  TimelineEventInput,
  TimelineOwner,
} from '../types/timeline.types.ts'
import { getErrorText } from '../utils/timelineErrors.ts'
import { EventTypeField } from './EventTypeField.tsx'

interface EventFormDialogProps {
  ownerType: TimelineOwner['type']
  // The event to edit, or null to add a new one
  event: TimelineEvent | null
  onSave: (input: TimelineEventInput) => Promise<void>
  onClose: () => void
}

export function EventFormDialog({ ownerType, event, onSave, onClose }: EventFormDialogProps) {
  // A job's event can move its stage, so the user has to choose the type
  const [type, setType] = useState<EventType | ''>(
    event?.type ?? (ownerType === 'job' ? '' : 'message_sent'),
  )
  const [date, setDate] = useState(event?.date ?? getToday())
  const [note, setNote] = useState(event?.note ?? '')
  const noteRequired = type === 'note'

  const handleSubmit = async () => {
    if (type === '') return false
    await onSave({ type, date, note: note.trim() || null })
    return true
  }

  return (
    <FormDialog
      title={event ? 'עריכת רישום' : 'רישום חדש'}
      canSave={type !== '' && date !== '' && (!noteRequired || note.trim() !== '')}
      getErrorText={getErrorText}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <EventTypeField ownerType={ownerType} value={type} onChange={setType} />
      <TextField
        label="תאריך"
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        required
        slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: '2999-12-31' } }}
      />
      <TextField
        label="פירוט"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        required={noteRequired}
        multiline
        minRows={2}
        slotProps={{ htmlInput: { dir: 'auto', maxLength: 2000 } }}
      />
    </FormDialog>
  )
}
