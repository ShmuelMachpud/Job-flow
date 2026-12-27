import TextField from '@mui/material/TextField'

interface CvNameFieldProps {
  value: string
  autoFocus?: boolean
  onChange: (name: string) => void
}

export function CvNameField({ value, autoFocus, onChange }: CvNameFieldProps) {
  return (
    <TextField
      label="שם הגרסה"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      required
      autoFocus={autoFocus}
      helperText="למשל Full Stack עברית"
      slotProps={{ htmlInput: { dir: 'auto', maxLength: 100 } }}
    />
  )
}
