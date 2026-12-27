import { useState } from 'react'
import { FormDialog } from '../../../shared/components/FormDialog.tsx'
import type { Cv } from '../types/cvs.types.ts'
import { getErrorText } from '../utils/cvErrors.ts'
import { CvNameField } from './CvNameField.tsx'

interface CvRenameDialogProps {
  cv: Cv
  onSave: (name: string) => Promise<unknown>
  onClose: () => void
}

export function CvRenameDialog({ cv, onSave, onClose }: CvRenameDialogProps) {
  const [name, setName] = useState(cv.name)

  return (
    <FormDialog
      title="שינוי שם"
      canSave={name.trim() !== ''}
      getErrorText={getErrorText}
      onSubmit={async () => {
        await onSave(name.trim())
        return true
      }}
      onClose={onClose}
    >
      <CvNameField value={name} autoFocus onChange={setName} />
    </FormDialog>
  )
}
