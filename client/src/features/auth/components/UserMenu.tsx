import { useState } from 'react'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import LogoutIcon from '@mui/icons-material/Logout'
import SmartToyOutlinedIcon from '@mui/icons-material/SmartToyOutlined'
import Avatar from '@mui/material/Avatar'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Snackbar from '@mui/material/Snackbar'
import Typography from '@mui/material/Typography'
import { Link } from 'react-router'
import type { User } from '../types/auth.types.ts'

interface UserMenuProps {
  user: User
  onSignOut: () => Promise<void>
}

export function UserMenu({ user, onSignOut }: UserMenuProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const [failed, setFailed] = useState(false)

  const handleSignOut = async () => {
    setAnchor(null)
    try {
      await onSignOut()
    } catch (err) {
      console.error(err)
      setFailed(true)
    }
  }

  return (
    <>
      <IconButton
        aria-label={`החשבון של ${user.name}`}
        aria-haspopup="menu"
        aria-expanded={anchor !== null}
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={{ p: 0.5 }}
      >
        <Avatar
          src={user.pictureUrl ?? undefined}
          alt=""
          slotProps={{ img: { referrerPolicy: 'no-referrer' } }}
          sx={{
            width: 32,
            height: 32,
            fontSize: '0.9375rem',
            fontWeight: 700,
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
          }}
        >
          {user.name.charAt(0)}
        </Avatar>
      </IconButton>
      <Menu
        open={anchor !== null}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        slotProps={{ paper: { sx: { minWidth: 200, maxWidth: 300 } } }}
      >
        <Typography component="li" role="presentation" sx={{ px: 2, py: 1, fontWeight: 600 }}>
          <bdi>{user.name}</bdi>
        </Typography>
        <Divider component="li" />
        <MenuItem component={Link} to="/cvs" onClick={() => setAnchor(null)}>
          <ListItemIcon>
            <DescriptionOutlinedIcon fontSize="small" />
          </ListItemIcon>
          קורות החיים שלי
        </MenuItem>
        <MenuItem component={Link} to="/agents" onClick={() => setAnchor(null)}>
          <ListItemIcon>
            <SmartToyOutlinedIcon fontSize="small" />
          </ListItemIcon>
          סוכנים מחוברים
        </MenuItem>
        <MenuItem onClick={() => void handleSignOut()}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          התנתקות
        </MenuItem>
      </Menu>
      <Snackbar
        open={failed}
        autoHideDuration={5000}
        onClose={() => setFailed(false)}
        message="ההתנתקות נכשלה. אפשר לנסות שוב."
      />
    </>
  )
}
