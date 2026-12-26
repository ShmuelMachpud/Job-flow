import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Paper from '@mui/material/Paper'
import { NavLink } from 'react-router'
import { NAV_ITEMS } from '../utils/navItems.ts'

// The page links on phones. Wide screens have them in TopBar.
export function BottomNav() {
  return (
    <Paper
      component="nav"
      aria-label="ראשי"
      square
      variant="outlined"
      sx={{
        display: { xs: 'flex', sm: 'none' },
        position: 'sticky',
        bottom: 0,
        zIndex: 'appBar',
        borderWidth: '1px 0 0',
        pb: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {NAV_ITEMS.map(({ to, label, Icon }) => (
        <ButtonBase
          key={to}
          component={NavLink}
          to={to}
          sx={{
            flex: 1,
            flexDirection: 'column',
            gap: 0.25,
            py: 1,
            fontSize: '0.8125rem',
            color: 'text.secondary',
            '&[aria-current]': { color: 'primary.main', fontWeight: 700 },
          }}
        >
          <Icon />
          <Box component="span">{label}</Box>
        </ButtonBase>
      ))}
    </Paper>
  )
}
