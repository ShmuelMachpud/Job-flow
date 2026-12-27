import { useState, type FormEvent, type ReactNode } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import type { Theme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'

interface FormDialogProps {
  title: string
  // The form's fields
  children: ReactNode
  canSave: boolean
  getErrorText: (err: unknown, fallback: string) => string
  // Returns false when a field is not valid, which keeps the dialog open
  onSubmit: () => Promise<boolean>
  // Another way to finish, which closes the dialog without the form's fields
  extraAction?: { label: string; run: () => Promise<void> }
  onClose: () => void
}

export function FormDialog({
  title,
  children,
  canSave,
  getErrorText,
  onSubmit,
  extraAction,
  onClose,
}: FormDialogProps) {
  const isPhone = useMediaQuery<Theme>((theme) => theme.breakpoints.down('sm'))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const save = async (run: () => Promise<boolean>) => {
    setSaving(true)
    setError(null)
    try {
      if (await run()) onClose()
      else setSaving(false)
    } catch (err) {
      console.error(err)
      setError(getErrorText(err, 'השמירה נכשלה. אפשר לנסות שוב.'))
      setSaving(false)
    }
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    // React passes a submit up to the form that this dialog was opened from
    event.stopPropagation()
    void save(onSubmit)
  }

  return (
    <Dialog
      open
      onClose={saving ? undefined : onClose}
      fullWidth
      fullScreen={isPhone}
      maxWidth="xs"
    >
      {/* A flex column, so that a long form scrolls between the title and the buttons */}
      <Box
        component="form"
        onSubmit={handleSubmit}
        noValidate
        sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, flexGrow: 1 }}
      >
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {children}
            {error && <Alert severity="error">{error}</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={saving}>
            ביטול
          </Button>
          {extraAction && (
            <Button
              onClick={() => void save(() => extraAction.run().then(() => true))}
              disabled={saving}
            >
              {extraAction.label}
            </Button>
          )}
          <Button type="submit" variant="contained" disabled={saving || !canSave}>
            שמירה
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
