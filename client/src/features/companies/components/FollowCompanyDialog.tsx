import { useState } from 'react'
import { FormDialog } from '../../../shared/components/FormDialog.tsx'
import {
  PickerField,
  type PickedItem,
  type PickedName,
} from '../../../shared/components/PickerField.tsx'
import type { CollectionState } from '../../../shared/hooks/useCollection.ts'
import { normalizeUrl } from '../../../shared/utils/url.ts'
import type { Company, CompanyInput } from '../types/companies.types.ts'
import { getErrorText } from '../utils/companyErrors.ts'
import { CareersUrlField } from './CareersUrlField.tsx'

interface FollowCompanyDialogProps {
  companies: CollectionState<Company>
  onAdd: (input: CompanyInput) => Promise<unknown>
  onEdit: (id: number, input: CompanyInput) => Promise<unknown>
  onClose: () => void
}

// Follows a company that is already saved, or a new one
export function FollowCompanyDialog({
  companies,
  onAdd,
  onEdit,
  onClose,
}: FollowCompanyDialogProps) {
  const [company, setCompany] = useState<PickedItem | PickedName | null>(null)
  const [url, setUrl] = useState('')
  const [urlInvalid, setUrlInvalid] = useState(false)

  const findSaved = (id: number | null) =>
    companies.status === 'ready' ? companies.items.find((item) => item.id === id) : undefined
  const saved = findSaved(company?.id ?? null)

  const pick = (picked: PickedItem | null) => {
    setCompany(picked)
    const savedUrl = findSaved(picked?.id ?? null)?.careersUrl
    if (savedUrl) setUrl(savedUrl)
  }

  const handleSubmit = async () => {
    const careersUrl = normalizeUrl(url.trim())
    if (!careersUrl || !company) {
      setUrlInvalid(!careersUrl)
      return false
    }
    if (saved) {
      const { id, ...input } = saved
      await onEdit(id, { ...input, careersUrl })
    } else {
      await onAdd({ name: company.name, type: 'employer', careersUrl, lastCheckedDate: null })
    }
    return true
  }

  return (
    <FormDialog
      title="חברה למעקב"
      canSave={company !== null && url.trim() !== ''}
      getErrorText={getErrorText}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <PickerField
        label="חברה"
        value={company}
        items={companies}
        addLabel="חברה חדשה"
        loadErrorText="לא הצלחנו לטעון את החברות"
        helperText={saved?.careersUrl ? 'החברה כבר במעקב. אפשר לעדכן את הקישור.' : undefined}
        onChange={pick}
        onAdd={(name) => setCompany({ id: null, name })}
      />
      <CareersUrlField
        value={url}
        invalid={urlInvalid}
        helperText="הדף באתר החברה שבו היא מפרסמת משרות"
        required
        onChange={(value) => {
          setUrl(value)
          setUrlInvalid(false)
        }}
      />
    </FormDialog>
  )
}
