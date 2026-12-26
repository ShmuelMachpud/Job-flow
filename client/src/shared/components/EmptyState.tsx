import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

interface EmptyStateProps {
  icon: ReactNode
  title: string
  text?: string
  action?: ReactNode
}

// Shown in place of a list that has no items
export function EmptyState({ icon, title, text, action }: EmptyStateProps) {
  return (
    <Stack spacing={2} sx={{ alignItems: 'center', textAlign: 'center', py: { xs: 5, sm: 8 } }}>
      <Box
        aria-hidden
        sx={{
          display: 'grid',
          placeItems: 'center',
          width: 72,
          height: 72,
          borderRadius: '50%',
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          '& svg': { fontSize: 34 },
        }}
      >
        {icon}
      </Box>
      <div>
        <Typography variant="h2" component="p">
          {title}
        </Typography>
        {text && (
          <Typography sx={{ color: 'text.secondary', mt: 0.5, maxWidth: 380 }}>{text}</Typography>
        )}
      </div>
      {action}
    </Stack>
  )
}
