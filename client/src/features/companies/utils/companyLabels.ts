import type { CompanyType } from '../types/companies.types.ts'

export const COMPANY_TYPE_LABELS: Record<CompanyType, string> = {
  employer: 'מעסיק',
  agency: 'סוכנות השמה',
  outsourcing: 'מיקור חוץ',
}
