import type { EmploymentScope, JobFit, WorkMode } from '../types/jobs.types.ts'

export const NOT_APPLIED_LABEL = 'עוד לא פניתי'

export const UNKNOWN_WORKPLACE_LABEL = 'מקום עבודה לא ידוע'

// A platform in the page's address that no job has any more
export const UNKNOWN_PLATFORM_LABEL = 'לא נמצאה'

export const FIT_LABELS: Record<JobFit, string> = {
  good: 'מתאים',
  borderline: 'גבולי',
  poor: 'לא מתאים',
}

// none is for the jobs that were not assessed yet
export type FitFilterValue = JobFit | 'none' | 'all'

export const FIT_FILTER_LABELS: Record<FitFilterValue, string> = {
  all: 'הכול',
  ...FIT_LABELS,
  none: 'לא הוערך',
}

export function isFitFilterValue(value: string): value is FitFilterValue {
  return Object.hasOwn(FIT_FILTER_LABELS, value)
}

export const WORK_MODE_LABELS: Record<WorkMode, string> = {
  office: 'מהמשרד',
  hybrid: 'היברידי',
  remote: 'מרחוק',
}

export const EMPLOYMENT_SCOPE_LABELS: Record<EmploymentScope, string> = {
  full_time: 'משרה מלאה',
  part_time: 'משרה חלקית',
}
