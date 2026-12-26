import type { ReactNode } from 'react'
import Avatar from '@mui/material/Avatar'

interface MonogramProps {
  // Its first letter is shown
  name: string | null
  // Shown when there is no name
  fallback?: ReactNode
  round?: boolean
}

export function Monogram({ name, fallback, round = false }: MonogramProps) {
  return (
    <Avatar
      aria-hidden
      variant={round ? 'circular' : 'rounded'}
      sx={{
        width: 44,
        height: 44,
        fontWeight: 700,
        color: 'primary.main',
        bgcolor: 'color-mix(in srgb, var(--mui-palette-primary-main) 12%, transparent)',
      }}
    >
      {name ? name.charAt(0).toUpperCase() : fallback}
    </Avatar>
  )
}
