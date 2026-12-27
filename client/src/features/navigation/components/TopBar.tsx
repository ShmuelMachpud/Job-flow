import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import { Link, NavLink } from 'react-router'
import { DarkBand } from '../../../shared/components/DarkBand.tsx'
import { Logo } from '../../../shared/components/Logo.tsx'
import { useDueTaskCount } from '../../tasks/hooks/useTasks.ts'
import { NAV_ITEMS } from '../utils/navItems.ts'

// The page links are here on wide screens, and in BottomNav on the others
export function TopBar({ userMenu }: { userMenu: ReactNode }) {
  const dueTaskCount = useDueTaskCount()

  return (
    <DarkBand component="header">
      <Container
        maxWidth="md"
        sx={{ display: 'flex', alignItems: 'center', height: { xs: 48, sm: 56 }, gap: 4 }}
      >
        <Box component={Link} to="/jobs" sx={{ color: 'inherit', textDecoration: 'none' }}>
          <Logo />
        </Box>
        <Box
          component="nav"
          aria-label="ראשי"
          sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5, flexGrow: 1 }}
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
              {/* Today's tasks are counted on their own link */}
              {to === '/tasks' && dueTaskCount > 0 && (
                <Box
                  component="span"
                  sx={{
                    marginInlineStart: 0.75,
                    px: 0.75,
                    minWidth: 20,
                    borderRadius: 10,
                    fontSize: '0.75rem',
                    lineHeight: '20px',
                    bgcolor: 'warning.main',
                    color: 'warning.contrastText',
                  }}
                >
                  {dueTaskCount}
                </Box>
              )}
            </Button>
          ))}
        </Box>
        <Box sx={{ marginInlineStart: 'auto' }}>{userMenu}</Box>
      </Container>
    </DarkBand>
  )
}
