import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { EventType } from '../types/timeline.types.ts'
import { EVENT_TYPE_LABELS } from '../utils/eventLabels.ts'

interface EventTypeChipsProps {
  // The types that probably come next
  types: EventType[]
  value: EventType | ''
  onChange: (type: EventType) => void
  // Moves to the full list
  onShowAll: () => void
}

export function EventTypeChips({ types, value, onChange, onShowAll }: EventTypeChipsProps) {
  return (
    <Stack spacing={1} role="group" aria-label="מה קרה">
      <Typography aria-hidden sx={{ fontWeight: 600 }}>
        מה קרה?
      </Typography>
      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
        {types.map((type) => (
          <Chip
            key={type}
            label={EVENT_TYPE_LABELS[type]}
            color={type === value ? 'primary' : 'default'}
            variant={type === value ? 'filled' : 'outlined'}
            aria-pressed={type === value}
            onClick={() => onChange(type)}
          />
        ))}
        <Chip label="משהו אחר..." variant="outlined" onClick={onShowAll} />
      </Stack>
    </Stack>
  )
}
