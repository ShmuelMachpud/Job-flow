import Badge from '@mui/material/Badge'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Paper from '@mui/material/Paper'
import { NavLink } from 'react-router'
import { useDueTaskCount } from '../../tasks/hooks/useTasks.ts'
import { NAV_ITEMS } from '../utils/navItems.ts'

// The page links on phones and small tablets. Wide screens have them in TopBar.
export function BottomNav() {
  const dueTaskCount = useDueTaskCount()

  return (
    <Paper
      component="nav"
      aria-label="ראשי"
      square
      variant="outlined"
      sx={{
        display: { xs: 'flex', md: 'none' },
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
            minWidth: 0,
            flexDirection: 'column',
            gap: 0.25,
            py: 1,
            fontSize: '0.75rem',
            color: 'text.secondary',
            '&[aria-current]': { color: 'primary.main', fontWeight: 700 },
          }}
        >
          {/* Today's tasks are counted on their own link */}
          <Badge badgeContent={to === '/tasks' ? dueTaskCount : 0} color="warning">
            <Icon />
          </Badge>
          <Box component="span">{label}</Box>
        </ButtonBase>
      ))}
    </Paper>
  )
}
