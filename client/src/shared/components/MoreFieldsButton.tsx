import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import Button from '@mui/material/Button'

// Adds the less common fields to a form. They stay, so that a field with a problem is never hidden.
export function MoreFieldsButton({ onClick }: { onClick: () => void }) {
  return (
    <Button onClick={onClick} endIcon={<ExpandMoreIcon />} sx={{ alignSelf: 'flex-start' }}>
      עוד פרטים
    </Button>
  )
}
