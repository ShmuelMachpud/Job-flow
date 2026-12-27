import { useState } from 'react'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { useCvs } from '../hooks/useCvs.ts'
import type { PickedCv } from '../types/cvs.types.ts'
import { CvUploadDialog } from './CvUploadDialog.tsx'

const UPLOAD = 'upload'

interface CvFieldProps {
  // Whether the CV is only ready, and was not sent yet
  ready?: boolean
  value: PickedCv | null
  onChange: (cv: PickedCv | null) => void
}

// Picks which CV was sent or is ready, or uploads a new one
export function CvField({ ready = false, value, onChange }: CvFieldProps) {
  const { state, add } = useCvs()
  const [uploading, setUploading] = useState(false)

  const cvs = state.status === 'ready' ? state.items : []
  // One that was removed from the list, or that the list has not loaded yet
  const unlisted = value && !cvs.some(({ id }) => id === value.id) ? value : null

  const handleChange = (picked: string) => {
    if (picked === UPLOAD) {
      setUploading(true)
      return
    }
    if (picked === String(unlisted?.id)) return
    const cv = cvs.find(({ id }) => String(id) === picked)
    onChange(cv ? { id: cv.id, name: cv.name, removed: false } : null)
  }

  return (
    <>
      <TextField
        select
        label={ready ? 'איזה קובץ מוכן' : 'איזה קובץ נשלח'}
        value={value ? String(value.id) : ''}
        onChange={(event) => handleChange(event.target.value)}
        error={state.status === 'error'}
        helperText={
          state.status === 'error' ? 'לא הצלחנו לטעון את קורות החיים' : 'לא חובה'
        }
      >
        <MenuItem value="">לא נבחר</MenuItem>
        {unlisted && (
          <MenuItem value={String(unlisted.id)}>
            <bdi>{unlisted.name}</bdi>
            {unlisted.removed && ' (לא ברשימה)'}
          </MenuItem>
        )}
        {cvs.map((cv) => (
          <MenuItem key={cv.id} value={String(cv.id)}>
            <bdi>{cv.name}</bdi>
          </MenuItem>
        ))}
        <MenuItem value={UPLOAD} sx={{ color: 'primary.main', fontWeight: 600 }}>
          העלאת קובץ חדש
        </MenuItem>
      </TextField>
      {uploading && (
        <CvUploadDialog
          onSave={async (input) => {
            const { id, name } = await add(input)
            onChange({ id, name, removed: false })
          }}
          onClose={() => setUploading(false)}
        />
      )}
    </>
  )
}
