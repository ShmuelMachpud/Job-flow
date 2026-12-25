import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'

interface SelectFieldProps<T extends string> {
  label: string
  value: T
  // The text of each value, in the order to show them
  labels: Record<T, string>
  // Shows the text of the empty value while it is chosen
  showEmpty?: boolean
  onChange: (value: T) => void
}

export function SelectField<T extends string>({
  label,
  value,
  labels,
  showEmpty = false,
  onChange,
}: SelectFieldProps<T>) {
  return (
    <TextField
      select
      label={label}
      value={value}
      onChange={(event) => onChange(event.target.value as T)}
      slotProps={
        showEmpty ? { select: { displayEmpty: true }, inputLabel: { shrink: true } } : undefined
      }
    >
      {(Object.keys(labels) as T[]).map((option) => (
        <MenuItem key={option} value={option}>
          {labels[option]}
        </MenuItem>
      ))}
    </TextField>
  )
}
