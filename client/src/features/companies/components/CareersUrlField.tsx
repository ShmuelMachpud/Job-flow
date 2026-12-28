import TextField from '@mui/material/TextField'

interface CareersUrlFieldProps {
  value: string
  invalid: boolean
  helperText?: string
  required?: boolean
  onChange: (value: string) => void
}

export function CareersUrlField({
  value,
  invalid,
  helperText,
  required,
  onChange,
}: CareersUrlFieldProps) {
  return (
    <TextField
      label="קישור לדף המשרות"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      required={required}
      error={invalid}
      helperText={invalid ? 'הקישור לא תקין' : helperText}
      slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'url', maxLength: 1900 } }}
    />
  )
}
