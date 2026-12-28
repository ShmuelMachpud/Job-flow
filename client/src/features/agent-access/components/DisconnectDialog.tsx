import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import { getErrorText } from '../utils/agentAccessErrors.ts'
import { useCloseOnBack } from '../../../shared/hooks/useCloseOnBack.ts'

interface DisconnectDialogProps {
  name: string
  onDisconnect: () => Promise<void>
  onClose: () => void
}

export function DisconnectDialog({ name, onDisconnect, onClose }: DisconnectDialogProps) {
  const [disconnecting, setDisconnecting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const requestClose = () => {
    if (!disconnecting) onClose()
  }
  useCloseOnBack(requestClose)

  const handleDisconnect = async () => {
    setDisconnecting(true)
    setError(null)
    try {
      await onDisconnect()
      onClose()
    } catch (err) {
      console.error(err)
      setError(getErrorText(err, 'הניתוק נכשל. אפשר לנסות שוב.'))
      setDisconnecting(false)
    }
  }

  return (
    <Dialog open onClose={requestClose} fullWidth maxWidth="xs">
      <DialogTitle>ניתוק סוכן</DialogTitle>
      <DialogContent>
        <DialogContentText>
          הגישה של <bdi>{name}</bdi> תיפסק מיד. מה שכבר נשמר יישאר, ואפשר לחבר שוב בכל זמן.
        </DialogContentText>
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={disconnecting}>
          ביטול
        </Button>
        <Button
          color="error"
          variant="contained"
          onClick={() => void handleDisconnect()}
          disabled={disconnecting}
        >
          ניתוק
        </Button>
      </DialogActions>
    </Dialog>
  )
}
