import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import { Link, NavLink } from 'react-router'
import { DarkBand } from '../../../shared/components/DarkBand.tsx'
import { Logo } from '../../../shared/components/Logo.tsx'
import { NAV_ITEMS } from '../utils/navItems.ts'

// The page links are here on wide screens, and in BottomNav on phones
export function TopBar({ userMenu }: { userMenu: ReactNode }) {
  return (
    <DarkBand component="header" sx={{ borderBottom: '1px solid rgb(255 255 255 / 0.14)' }}>
      <Container maxWidth="md" sx={{ display: 'flex', alignItems: 'center', height: 64, gap: 4 }}>
        <Box component={Link} to="/jobs" sx={{ color: 'inherit', textDecoration: 'none' }}>
          <Logo />
        </Box>
        <Box
          component="nav"
          aria-label="ראשי"
          sx={{ display: { xs: 'none', sm: 'flex' }, gap: 0.5, flexGrow: 1 }}
        >
          {NAV_ITEMS.map(({ to, label }) => (
            <Button
              key={to}
              component={NavLink}
              to={to}
              sx={{
                px: 1.5,
                color: 'text.secondary',
                '&[aria-current]': { color: 'primary.main', bgcolor: 'rgb(255 255 255 / 0.1)' },
              }}
            >
              {label}
            </Button>
          ))}
        </Box>
        <Box sx={{ marginInlineStart: 'auto' }}>{userMenu}</Box>
      </Container>
    </DarkBand>
  )
}
