import type { ReactNode } from 'react'
import Box from '@mui/material/Box'

// Short lines of a label and its value, for a row in a list. The children are Fact components.
export function FactList({ children }: { children: ReactNode }) {
  return (
    <Box
      component="dl"
      sx={{
        display: 'grid',
        gridTemplateColumns: 'minmax(56px, max-content) minmax(0, 1fr)',
        columnGap: 1.5,
        rowGap: 0.5,
        m: 0,
        typography: 'body2',
        overflowWrap: 'anywhere',
        '&:empty': { display: 'none' },
      }}
    >
      {children}
    </Box>
  )
}

export function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <Box component="dt" sx={{ color: 'text.secondary' }}>
        {label}
      </Box>
      <Box component="dd" sx={{ m: 0 }}>
        {children}
      </Box>
    </>
  )
}
