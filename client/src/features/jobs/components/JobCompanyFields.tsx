import { PickerField } from '../../../shared/components/PickerField.tsx'
import type { CollectionState } from '../../../shared/hooks/useCollection.ts'
import type { Company } from '../../companies/types/companies.types.ts'
import type { JobFormValues } from '../utils/jobForm.ts'

export type JobCompanyField = 'company' | 'viaCompany'

interface JobCompanyFieldsProps {
  values: Pick<JobFormValues, JobCompanyField>
  companies: CollectionState<Company>
  onChange: (changes: Partial<Pick<JobFormValues, JobCompanyField>>) => void
  onAdd: (field: JobCompanyField, name: string) => void
}

// The workplace, and apart from it the company that recruits for it
export function JobCompanyFields({ values, companies, onChange, onAdd }: JobCompanyFieldsProps) {
  return (
    <>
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
    </>
  )
}
