import ListSubheader from '@mui/material/ListSubheader'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import type { EventType, TimelineOwner } from '../types/timeline.types.ts'
import { EVENT_TYPE_LABELS, getEventTypeGroups } from '../utils/eventLabels.ts'

interface EventTypeFieldProps {
  ownerType: TimelineOwner['type']
  // Whether a job's event can be a LinkedIn connection
  withConnection: boolean
  // Whether to show the list at once
  autoOpen?: boolean
  value: EventType | ''
  onChange: (type: EventType) => void
}

export function EventTypeField({
  ownerType,
  withConnection,
  autoOpen = false,
  value,
  onChange,
}: EventTypeFieldProps) {
  return (
    <TextField
      select
      required
      label="מה קרה"
      slotProps={{ select: { defaultOpen: autoOpen } }}
      value={value}
      onChange={(event) => onChange(event.target.value as EventType)}
    >
      {getEventTypeGroups(ownerType, withConnection).flatMap(({ title, types }) => [
        // Without pointerEvents, a click on the title counts as choosing an empty value
        title && (
          <ListSubheader key={title} sx={{ pointerEvents: 'none' }}>
            {title}
          </ListSubheader>
        ),
        ...types.map((type) => (
          <MenuItem key={type} value={type}>
            {EVENT_TYPE_LABELS[type]}
          </MenuItem>
        )),
      ])}
    </TextField>
  )
}
