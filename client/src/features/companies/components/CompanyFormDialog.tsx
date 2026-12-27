import { useState } from 'react'
import TextField from '@mui/material/TextField'
import { FormDialog } from '../../../shared/components/FormDialog.tsx'
import { SelectField } from '../../../shared/components/SelectField.tsx'
import type { Company, CompanyInput, CompanyType } from '../types/companies.types.ts'
import { getErrorText } from '../utils/companyErrors.ts'
import { COMPANY_TYPE_LABELS } from '../utils/companyLabels.ts'

interface CompanyFormDialogProps {
  // The company to edit, or null to add a new one
  company: Company | null
  // The name to start a new company with
  initialName?: string
  initialType?: CompanyType
  onSave: (input: CompanyInput) => Promise<unknown>
  onClose: () => void
}

export function CompanyFormDialog({
  company,
  initialName = '',
  initialType = 'employer',
  onSave,
  onClose,
}: CompanyFormDialogProps) {
  const [name, setName] = useState(company?.name ?? initialName)
  const [type, setType] = useState<CompanyType>(company?.type ?? initialType)

  const handleSubmit = async () => {
    await onSave({ name: name.trim(), type })
    return true
  }

  return (
    <FormDialog
      title={company ? 'עריכת חברה' : 'חברה חדשה'}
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
      <SelectField label="סוג" value={type} labels={COMPANY_TYPE_LABELS} onChange={setType} />
    </FormDialog>
  )
}
