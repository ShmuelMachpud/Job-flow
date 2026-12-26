import FormHelperText from '@mui/material/FormHelperText'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import type { PublicationType } from '../types/publications.types.ts'

interface PublicationTypeFieldProps {
  type: PublicationType
  role: string
  small?: boolean
  onTypeChange: (type: PublicationType) => void
  onRoleChange: (role: string) => void
}

// Asks whether a new publication is a job, so that a job is never saved without its role
export function PublicationTypeField({
  type,
  role,
  small = false,
  onTypeChange,
  onRoleChange,
}: PublicationTypeFieldProps) {
  return (
    <Stack spacing={2}>
      <div>
        <ToggleButtonGroup
          exclusive
          fullWidth
          size="small"
          color="primary"
          aria-label="מה יש בפרסום"
          value={type}
          // null when the chosen button is clicked again
          onChange={(_event, value: PublicationType | null) => value && onTypeChange(value)}
        >
          <ToggleButton value="job">משרה</ToggleButton>
          <ToggleButton value="contact">איש קשר בלבד</ToggleButton>
        </ToggleButtonGroup>
        {type === 'contact' && <FormHelperText>לא תיווצר משרה מהפרסום</FormHelperText>}
      </div>
      {type === 'job' && (
        <TextField
          label="תפקיד"
          required
          size={small ? 'small' : 'medium'}
          value={role}
          onChange={(event) => onRoleChange(event.target.value)}
          helperText="המשרה תופיע גם במסך המשרות"
          slotProps={{ htmlInput: { dir: 'auto', maxLength: 200 } }}
        />
      )}
    </Stack>
  )
}
