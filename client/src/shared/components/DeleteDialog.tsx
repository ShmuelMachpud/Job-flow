import { useState, type ReactNode } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import { useCloseOnBack } from '../hooks/useCloseOnBack.ts'

interface DeleteDialogProps {
  title: string
  // What will be deleted
  children: ReactNode
  getErrorText: (err: unknown, fallback: string) => string
  onDelete: () => Promise<void>
  onClose: () => void
}

export function DeleteDialog({
  title,
  children,
  getErrorText,
  onDelete,
  onClose,
}: DeleteDialogProps) {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const requestClose = () => {
    if (!deleting) onClose()
  }
  useCloseOnBack(requestClose)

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
    <Dialog open onClose={requestClose} fullWidth maxWidth="xs">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText>{children} אי אפשר לבטל את המחיקה.</DialogContentText>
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
