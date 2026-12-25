import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { ServerStatus } from '../../health/components/ServerStatus.tsx'

export function HomePage() {
  return (
    <Stack spacing={3}>
      <div>
        <Typography variant="h4" component="h1" gutterBottom>
          ניהול חיפוש עבודה
        </Typography>
        <Typography sx={{ color: 'text.secondary' }}>
          מעקב אחרי משרות, שליחת קורות חיים וקשרים עם מגייסים וחברות
        </Typography>
      </div>
      <ServerStatus />
    </Stack>
  )
}
