import { useState } from 'react'
import TextField from '@mui/material/TextField'
import { FormDialog } from '../../../shared/components/FormDialog.tsx'
import { SelectField } from '../../../shared/components/SelectField.tsx'
import { getToday } from '../../../shared/utils/date.ts'
import type { EventType, TimelineEvent, TimelineEventInput } from '../types/timeline.types.ts'
import { EVENT_TYPE_LABELS } from '../utils/eventLabels.ts'
import { getErrorText } from '../utils/timelineErrors.ts'

interface EventFormDialogProps {
  // The event to edit, or null to add a new one
  event: TimelineEvent | null
  onSave: (input: TimelineEventInput) => Promise<unknown>
  onClose: () => void
}

export function EventFormDialog({ event, onSave, onClose }: EventFormDialogProps) {
  const [type, setType] = useState<EventType>(event?.type ?? 'message_sent')
  const [date, setDate] = useState(event?.date ?? getToday())
  const [note, setNote] = useState(event?.note ?? '')
  const noteRequired = type === 'note'

  const handleSubmit = async () => {
    await onSave({ type, date, note: note.trim() || null })
    return true
  }

  return (
    <FormDialog
      title={event ? 'עריכת רישום' : 'רישום חדש'}
      canSave={date !== '' && (!noteRequired || note.trim() !== '')}
      getErrorText={getErrorText}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <SelectField label="מה קרה" value={type} labels={EVENT_TYPE_LABELS} onChange={setType} />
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
