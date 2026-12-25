import ListSubheader from '@mui/material/ListSubheader'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import type { EventType, TimelineOwner } from '../types/timeline.types.ts'
import { EVENT_TYPE_GROUPS, EVENT_TYPE_LABELS } from '../utils/eventLabels.ts'

interface EventTypeFieldProps {
  ownerType: TimelineOwner['type']
  value: EventType | ''
  onChange: (type: EventType) => void
}

export function EventTypeField({ ownerType, value, onChange }: EventTypeFieldProps) {
  return (
    <TextField
      select
      required
      label="מה קרה"
      value={value}
      onChange={(event) => onChange(event.target.value as EventType)}
    >
      {EVENT_TYPE_GROUPS[ownerType].flatMap(({ title, types }) => [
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
