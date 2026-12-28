import { useState } from 'react'
import TextField from '@mui/material/TextField'
import { FormDialog } from '../../../shared/components/FormDialog.tsx'
import { SelectField } from '../../../shared/components/SelectField.tsx'
import { getJobBoardHost } from '../../../shared/utils/jobBoards.ts'
import { normalizeUrl } from '../../../shared/utils/url.ts'
import type { Platform, PlatformInput, PlatformType } from '../types/platforms.types.ts'
import { getErrorText } from '../utils/platformErrors.ts'
import { PLATFORM_TYPE_LABELS } from '../utils/platformLabels.ts'

interface PlatformFormDialogProps {
  // The platform to edit, or null to add a new one
  platform: Platform | null
  // The name to start a new platform with
  initialName?: string
  onSave: (input: PlatformInput) => Promise<unknown>
  onClose: () => void
}

export function PlatformFormDialog({
  platform,
  initialName = '',
  onSave,
  onClose,
}: PlatformFormDialogProps) {
  const [name, setName] = useState(platform?.name ?? initialName)
  const [url, setUrl] = useState(platform?.url ?? '')
  const [type, setType] = useState<PlatformType | null>(platform?.type ?? null)
  // Until the user picks, a known job board is recognized by its name
  const shownType = type ?? (getJobBoardHost(name) ? 'job_board' : 'network')
  const [urlInvalid, setUrlInvalid] = useState(false)

  const handleSubmit = async () => {
    const typedUrl = url.trim()
    const normalizedUrl = typedUrl ? normalizeUrl(typedUrl) : null
    if (typedUrl && !normalizedUrl) {
      setUrlInvalid(true)
      return false
    }
    await onSave({ name: name.trim(), url: normalizedUrl, type: shownType })
    return true
  }

  return (
    <FormDialog
      title={platform ? 'עריכת פלטפורמה' : 'פלטפורמה חדשה'}
      canSave={name.trim() !== ''}
      getErrorText={getErrorText}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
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
      <SelectField
        label="סוג"
        value={shownType}
        labels={PLATFORM_TYPE_LABELS}
        onChange={setType}
      />
    </FormDialog>
  )
}
