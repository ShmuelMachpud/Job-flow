import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'

interface SelectFieldProps<T extends string> {
  label: string
  value: T
  // The text of each value, in the order to show them
  labels: Record<T, string>
  onChange: (value: T) => void
}

export function SelectField<T extends string>({
  label,
  value,
  labels,
  onChange,
}: SelectFieldProps<T>) {
  return (
    <TextField
      select
      label={label}
      value={value}
      onChange={(event) => onChange(event.target.value as T)}
    >
      {(Object.keys(labels) as T[]).map((option) => (
        <MenuItem key={option} value={option}>
          {labels[option]}
        </MenuItem>
      ))}
    </TextField>
  )
}
