import { useState } from 'react'
import TextField from '@mui/material/TextField'
import { FormDialog } from '../../../shared/components/FormDialog.tsx'
import { SelectField } from '../../../shared/components/SelectField.tsx'
import { getToday } from '../../../shared/utils/date.ts'
import { normalizeUrl } from '../../../shared/utils/url.ts'
import type { Company, CompanyInput, CompanyType } from '../types/companies.types.ts'
import { getErrorText } from '../utils/companyErrors.ts'
import { COMPANY_TYPE_LABELS } from '../utils/companyLabels.ts'
import { CareersUrlField } from './CareersUrlField.tsx'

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
  const [careersUrl, setCareersUrl] = useState(company?.careersUrl ?? '')
  const [urlInvalid, setUrlInvalid] = useState(false)
  const [lastCheckedDate, setLastCheckedDate] = useState(company?.lastCheckedDate ?? '')

  const handleSubmit = async () => {
    const typedUrl = careersUrl.trim()
    const normalizedUrl = typedUrl ? normalizeUrl(typedUrl) : null
    if (typedUrl && !normalizedUrl) {
      setUrlInvalid(true)
      return false
    }
    await onSave({
      name: name.trim(),
      type,
      careersUrl: normalizedUrl,
      lastCheckedDate: lastCheckedDate || null,
    })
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
      <CareersUrlField
        value={careersUrl}
        invalid={urlInvalid}
        helperText="לא חובה. חברה עם קישור מופיעה ב״חברות למעקב״."
        onChange={(value) => {
          setCareersUrl(value)
          setUrlInvalid(false)
        }}
      />
      {careersUrl.trim() !== '' && (
        <TextField
          label="נבדק לאחרונה"
          type="date"
          value={lastCheckedDate}
          onChange={(event) => setLastCheckedDate(event.target.value)}
          helperText="מתי חיפשת שם משרות. אפשר להשאיר ריק."
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: getToday() } }}
        />
      )}
    </FormDialog>
  )
}
