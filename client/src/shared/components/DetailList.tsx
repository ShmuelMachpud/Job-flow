import type { ReactNode } from 'react'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'

// Each label above its value. The children are Detail components.
export function DetailList({
  children,
  minColumnWidth = 130,
}: {
  children: ReactNode
  minColumnWidth?: number
}) {
  return (
    <Paper
      variant="outlined"
      component="dl"
      sx={{
        display: 'grid',
        gridTemplateColumns: `repeat(auto-fill, minmax(min(${minColumnWidth}px, 100%), 1fr))`,
        gap: 2.5,
        m: 0,
        p: 2.5,
        '&:empty': { display: 'none' },
      }}
    >
      {children}
    </Paper>
  )
}

// Shows nothing when the value is missing
export function Detail({ label, children }: { label: string; children: ReactNode }) {
  if (children === null || children === undefined || children === false || children === '')
    return null
  return (
    <div>
      <Typography component="dt" variant="body2" sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
      <Typography
        component="dd"
        sx={{ m: 0, minWidth: 0, fontWeight: 500, overflowWrap: 'anywhere' }}
      >
        {children}
      </Typography>
    </div>
  )
}
