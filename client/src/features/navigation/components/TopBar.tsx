import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import { Link } from 'react-router'
import { DarkBand } from '../../../shared/components/DarkBand.tsx'
import { Logo } from '../../../shared/components/Logo.tsx'
import { useNavItems } from '../hooks/useNavItems.ts'

// The page links are here on wide screens, and in BottomNav on the others
export function TopBar({ userMenu }: { userMenu: ReactNode }) {
  const items = useNavItems()

  return (
    <DarkBand component="header">
      <Container
        maxWidth="lg"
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
          {items.map(({ to, label, isCurrent, count }) => (
            <Button
              key={to}
              component={Link}
              to={to}
              aria-current={isCurrent ? 'page' : undefined}
              sx={{
                px: 1.5,
                color: 'text.secondary',
                '&[aria-current]': { color: 'primary.main', bgcolor: 'rgb(255 255 255 / 0.1)' },
              }}
            >
              {label}
              {count > 0 && (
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
                  {count}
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
