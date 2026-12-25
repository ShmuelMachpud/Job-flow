import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

interface PageHeaderProps {
  title: string
  // Leave out while the page cannot add items yet
  onAdd?: () => void
}

export function PageHeader({ title, onAdd }: PageHeaderProps) {
  return (
    <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
      <Typography variant="h4" component="h1">
        {title}
      </Typography>
      {onAdd && (
        <Button variant="contained" onClick={onAdd}>
          הוספה
        </Button>
      )}
    </Stack>
  )
}
