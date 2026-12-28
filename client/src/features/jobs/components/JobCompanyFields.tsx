import { PickerField } from '../../../shared/components/PickerField.tsx'
import type { CollectionState } from '../../../shared/hooks/useCollection.ts'
import type { Company } from '../../companies/types/companies.types.ts'
import type { JobFormValues } from '../utils/jobForm.ts'

export type JobCompanyField = 'company' | 'viaCompany'

interface JobCompanyFieldProps {
  values: Pick<JobFormValues, JobCompanyField>
  companies: CollectionState<Company>
  onChange: (changes: Partial<Pick<JobFormValues, JobCompanyField>>) => void
  onAdd: (field: JobCompanyField, name: string) => void
}

export function WorkplaceField({ values, companies, onChange, onAdd }: JobCompanyFieldProps) {
  return (
    <PickerField
      label="מקום העבודה"
      value={values.company}
      items={companies}
      addLabel="הוספת חברה"
      loadErrorText="לא הצלחנו לטעון את החברות"
      helperText="החברה שבה תעבוד בפועל. אם השם לא ידוע, מספיק תיאור, כמו ארגון ביטחוני."
      onChange={(company) => onChange({ company })}
      onAdd={(name) => onAdd('company', name)}
      nameOption={{ label: 'רק תיאור', onPick: (company) => onChange({ company }) }}
    />
  )
}

// The company that recruits for the workplace, when it is another one
export function RecruiterField({ values, companies, onChange, onAdd }: JobCompanyFieldProps) {
  return (
    <PickerField
      label="חברה מגייסת (אם יש)"
      value={values.viaCompany}
      items={companies}
      addLabel="הוספת חברה"
      loadErrorText="לא הצלחנו לטעון את החברות"
      helperText="סוכנות או חברה אחרת שמחפשת עובדים עבור מקום העבודה"
      onChange={(viaCompany) => onChange({ viaCompany })}
      onAdd={(name) => onAdd('viaCompany', name)}
    />
  )
}
