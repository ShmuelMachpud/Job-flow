import Badge from '@mui/material/Badge'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Paper from '@mui/material/Paper'
import { Link } from 'react-router'
import { useNavItems } from '../hooks/useNavItems.ts'

// The page links on phones and small tablets. Wide screens have them in TopBar.
export function BottomNav() {
  const items = useNavItems()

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
      {items.map(({ to, label, Icon, isCurrent, count }) => (
        <ButtonBase
          key={to}
          component={Link}
          to={to}
          aria-current={isCurrent ? 'page' : undefined}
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
          <Badge badgeContent={count} color="warning">
            <Icon />
          </Badge>
          <Box component="span">{label}</Box>
        </ButtonBase>
      ))}
    </Paper>
  )
}
