import Box from '@mui/material/Box'
import { KINDS, type Kind } from '../utils/kinds.ts'

interface KindIconProps {
  kind: Kind
  // Beside a page's title
  large?: boolean
}

export function KindIcon({ kind, large = false }: KindIconProps) {
  const { Icon, color } = KINDS[kind]
  const size = large ? 44 : 28
  return (
    <Box
      aria-hidden
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        display: 'grid',
        placeItems: 'center',
        borderRadius: 1,
        color,
        bgcolor: `color-mix(in srgb, ${color} 14%, transparent)`,
      }}
    >
      <Icon sx={{ fontSize: large ? 26 : 18 }} />
    </Box>
  )
}
