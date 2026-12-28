import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'

interface DiscardDialogProps {
  onDiscard: () => void
  onClose: () => void
}

// Asks before closing a form that the user started to fill in
export function DiscardDialog({ onDiscard, onClose }: DiscardDialogProps) {
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>לסגור בלי לשמור?</DialogTitle>
      <DialogContent>
        <DialogContentText>מה שמילאת בטופס יימחק.</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button color="error" onClick={onDiscard}>
          סגירה בלי לשמור
        </Button>
        <Button variant="contained" onClick={onClose} autoFocus>
          המשך מילוי
        </Button>
      </DialogActions>
    </Dialog>
  )
}
