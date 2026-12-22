import { useState } from 'react'
import Avatar from '@mui/material/Avatar'
import Button from '@mui/material/Button'
import Snackbar from '@mui/material/Snackbar'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { User } from '../types/auth.types.ts'

interface UserMenuProps {
  user: User
  onSignOut: () => Promise<void>
}

export function UserMenu({ user, onSignOut }: UserMenuProps) {
  const [failed, setFailed] = useState(false)

  const handleSignOut = async () => {
    try {
      await onSignOut()
    } catch (err) {
      console.error(err)
      setFailed(true)
    }
  }

  return (
    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
      <Avatar
        src={user.pictureUrl ?? undefined}
        alt=""
        slotProps={{ img: { referrerPolicy: 'no-referrer' } }}
        sx={{ width: 32, height: 32 }}
      >
        {user.name.charAt(0)}
      </Avatar>
      <Typography component="span">{user.name}</Typography>
      <Button color="inherit" onClick={() => void handleSignOut()}>
        התנתקות
      </Button>
      <Snackbar
        open={failed}
        autoHideDuration={5000}
        onClose={() => setFailed(false)}
        message="ההתנתקות נכשלה. אפשר לנסות שוב."
      />
    </Stack>
  )
}
