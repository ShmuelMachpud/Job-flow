import FormHelperText from '@mui/material/FormHelperText'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import type { PublicationType } from '../types/publications.types.ts'
import { PUBLICATION_TYPES, TYPE_DESCRIPTIONS, TYPE_LABELS } from '../utils/publicationLabels.ts'

interface PublicationTypeFieldProps {
  value: PublicationType
  onChange: (type: PublicationType) => void
}

// Changes the type of a saved publication
export function PublicationTypeField({ value, onChange }: PublicationTypeFieldProps) {
  return (
    <div>
      <ToggleButtonGroup
        exclusive
        fullWidth
        size="small"
        color="primary"
        aria-label="סוג הפרסום"
        value={value}
        // null when the chosen button is clicked again
        onChange={(_event, next: PublicationType | null) => next && onChange(next)}
      >
        {PUBLICATION_TYPES.map((type) => (
          <ToggleButton key={type} value={type}>
            {TYPE_LABELS[type]}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <FormHelperText>{TYPE_DESCRIPTIONS[value]}</FormHelperText>
    </div>
  )
}
