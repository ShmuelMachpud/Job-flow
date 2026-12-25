import { useState, type FormEvent } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import type { Platform, PlatformInput } from '../types/platforms.types.ts'
import { getErrorText } from '../utils/platformErrors.ts'
import { normalizeUrl } from '../utils/platformUrl.ts'

interface PlatformFormDialogProps {
  // The platform to edit, or null to add a new one
  platform: Platform | null
  onSave: (input: PlatformInput) => Promise<void>
  onClose: () => void
}

export function PlatformFormDialog({ platform, onSave, onClose }: PlatformFormDialogProps) {
  const [name, setName] = useState(platform?.name ?? '')
  const [url, setUrl] = useState(platform?.url ?? '')
  const [urlInvalid, setUrlInvalid] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const typedUrl = url.trim()
    const normalizedUrl = typedUrl ? normalizeUrl(typedUrl) : null
    if (typedUrl && !normalizedUrl) {
      setUrlInvalid(true)
      return
    }

    setSaving(true)
    setError(null)
    try {
      await onSave({ name: name.trim(), url: normalizedUrl })
      onClose()
    } catch (err) {
      console.error(err)
      setError(getErrorText(err, 'השמירה נכשלה. אפשר לנסות שוב.'))
      setSaving(false)
    }
  }

  return (
    <Dialog open onClose={saving ? undefined : onClose} fullWidth maxWidth="xs">
      <form onSubmit={(event) => void handleSubmit(event)} noValidate>
        <DialogTitle>{platform ? 'עריכת פלטפורמה' : 'פלטפורמה חדשה'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="שם"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              autoFocus
              slotProps={{ htmlInput: { maxLength: 100 } }}
            />
            <TextField
              label="קישור"
              value={url}
              onChange={(event) => {
                setUrl(event.target.value)
                setUrlInvalid(false)
              }}
              error={urlInvalid}
              helperText={urlInvalid ? 'הקישור לא תקין' : 'לא חובה'}
              slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'url', maxLength: 1900 } }}
            />
            {error && <Alert severity="error">{error}</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={saving}>
            ביטול
          </Button>
          <Button type="submit" variant="contained" disabled={saving || name.trim() === ''}>
            שמירה
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
