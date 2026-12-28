import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { Link as RouterLink } from 'react-router'
import type { Kind } from '../utils/kinds.ts'
import { KindIcon } from './KindIcon.tsx'

interface RelatedListProps {
  // Such as "מקושר למשרה"
  title: string
  // Related components
  children: ReactNode
}

// The other pages that this page is linked to
export function RelatedList({ title, children }: RelatedListProps) {
  return (
    <Paper variant="outlined" component="section" sx={{ p: 2.5 }}>
      <Typography variant="h2" sx={{ fontSize: '1rem', mb: 2 }}>
        {title}
      </Typography>
      <Box component="ul" sx={{ display: 'grid', gap: 2, m: 0, p: 0, listStyle: 'none' }}>
        {children}
      </Box>
    </Paper>
  )
}

interface RelatedProps {
  kind: Kind
  // What it is to this page, such as "איש קשר"
  relation: string
  to: string
  children: ReactNode
}

export function Related({ kind, relation, to, children }: RelatedProps) {
  return (
    <Box component="li" sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <KindIcon kind={kind} />
      <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {relation}
        </Typography>
        <Link component={RouterLink} to={to} sx={{ fontWeight: 500 }}>
          {children}
        </Link>
      </Box>
    </Box>
  )
}
