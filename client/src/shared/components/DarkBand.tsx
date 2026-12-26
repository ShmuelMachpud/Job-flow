import Box, { type BoxProps } from '@mui/material/Box'
import { BAND_COLOR } from '../theme/theme.ts'

// A deep green area. What is inside it always uses the dark color scheme.
export function DarkBand({ sx, ...props }: BoxProps) {
  return (
    <Box
      data-mui-color-scheme="dark"
      {...props}
      sx={[
        { bgcolor: BAND_COLOR, color: 'text.primary' },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  )
}
