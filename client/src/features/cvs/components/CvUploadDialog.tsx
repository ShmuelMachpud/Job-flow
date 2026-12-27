import { useState } from 'react'
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import FormHelperText from '@mui/material/FormHelperText'
import { FormDialog } from '../../../shared/components/FormDialog.tsx'
import type { NewCvInput } from '../types/cvs.types.ts'
import { getErrorText } from '../utils/cvErrors.ts'
import { CV_FILE_TYPES, getFileProblem, getNameFromFile } from '../utils/cvFile.ts'
import { CvNameField } from './CvNameField.tsx'

interface CvUploadDialogProps {
  initialName?: string
  onSave: (input: NewCvInput) => Promise<unknown>
  onClose: () => void
}

export function CvUploadDialog({ initialName = '', onSave, onClose }: CvUploadDialogProps) {
  const [file, setFile] = useState<File | null>(null)
  const [name, setName] = useState(initialName)
  const problem = file && getFileProblem(file)

  const pickFile = (next: File) => {
    // Keeps a name that the user typed
    if (name.trim() === '' || (file && name === getNameFromFile(file))) {
      setName(getNameFromFile(next))
    }
    setFile(next)
  }

  const handleSubmit = async () => {
    if (!file) return false
    await onSave({ name: name.trim(), file })
    return true
  }

  return (
    <FormDialog
      title="העלאת קורות חיים"
      canSave={file !== null && problem === null && name.trim() !== ''}
      getErrorText={getErrorText}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <Box>
        <Button
          component="label"
          variant="outlined"
          fullWidth
          startIcon={<UploadFileOutlinedIcon />}
          sx={{ py: 1.5, overflowWrap: 'anywhere' }}
        >
          {file ? <bdi>{file.name}</bdi> : 'בחירת קובץ'}
          <Box
            component="input"
            type="file"
            accept={CV_FILE_TYPES}
            aria-label="קובץ קורות החיים"
            onChange={(event) => {
              const picked = event.target.files?.[0]
              if (picked) pickFile(picked)
            }}
            // Hidden from view only, so that the keyboard can still reach it
            sx={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }}
          />
        </Button>
        <FormHelperText error={problem !== null} sx={{ mx: 1.75 }}>
          {problem ?? 'PDF או Word, עד 5MB'}
        </FormHelperText>
      </Box>
      <CvNameField value={name} onChange={setName} />
    </FormDialog>
  )
}
