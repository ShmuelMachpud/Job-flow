import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import type { Platform } from '../types/platforms.types.ts'
import { getErrorText } from '../utils/platformErrors.ts'

interface DeletePlatformDialogProps {
  platform: Platform
  onDelete: () => Promise<void>
  onClose: () => void
}

export function DeletePlatformDialog({ platform, onDelete, onClose }: DeletePlatformDialogProps) {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleDelete = async () => {
    setDeleting(true)
    setError(null)
    try {
      await onDelete()
      onClose()
    } catch (err) {
      console.error(err)
      setError(getErrorText(err, 'המחיקה נכשלה. אפשר לנסות שוב.'))
      setDeleting(false)
    }
  }

  return (
    <Dialog open onClose={deleting ? undefined : onClose} fullWidth maxWidth="xs">
      <DialogTitle>מחיקת פלטפורמה</DialogTitle>
      <DialogContent>
        <DialogContentText>
          למחוק את <bdi>{platform.name}</bdi>? אי אפשר לבטל את המחיקה.
        </DialogContentText>
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={deleting}>
          ביטול
        </Button>
        <Button
          color="error"
          variant="contained"
          onClick={() => void handleDelete()}
          disabled={deleting}
        >
          מחיקה
        </Button>
      </DialogActions>
    </Dialog>
  )
}
