import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { PlatformsSection } from '../../platforms/components/PlatformsSection.tsx'

export function SettingsPage() {
  return (
    <Stack spacing={3}>
      <Typography variant="h4" component="h1">
        הגדרות
      </Typography>
      <PlatformsSection />
    </Stack>
  )
}
