import type { EmploymentScope, WorkMode } from '../types/jobs.types.ts'

export const NOT_APPLIED_LABEL = 'עוד לא פניתי'

export const WORK_MODE_LABELS: Record<WorkMode, string> = {
  office: 'מהמשרד',
  hybrid: 'היברידי',
  remote: 'מרחוק',
}

export const EMPLOYMENT_SCOPE_LABELS: Record<EmploymentScope, string> = {
  full_time: 'משרה מלאה',
  part_time: 'משרה חלקית',
}
