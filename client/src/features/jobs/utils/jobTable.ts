import { addDays, getToday } from '../../../shared/utils/date.ts'
import { sortItems, type Sort } from '../../../shared/utils/sort.ts'
import { CLOSED_STAGES } from '../../timeline/types/timeline.types.ts'
import type { Job } from '../types/jobs.types.ts'
import { ROUTE_STAGES } from './jobStatus.ts'

export const JOB_SORT_KEYS = [
  'role',
  'stage',
  'sent',
  'through',
  'platform',
  'next',
  'fit',
] as const
export type JobSortKey = (typeof JOB_SORT_KEYS)[number]

// The last ones that were sent first
export const DEFAULT_JOB_SORT: Sort<JobSortKey> = { key: 'sent', direction: 'desc' }

// The orders to choose from where there are no column titles to press
export const JOB_SORT_LABELS = {
  '-sent': 'נשלח לאחרונה',
  sent: 'נשלח מזמן',
  next: 'המשימה הקרובה',
  stage: 'סטטוס',
  role: 'שם התפקיד',
  platform: 'פלטפורמה',
}

const STAGE_ORDER = [...ROUTE_STAGES, ...CLOSED_STAGES]
const FIT_ORDER = ['good', 'borderline', 'poor']

export function sortJobs(jobs: Job[], { key, direction }: Sort<JobSortKey>): Job[] {
  const getValue: Record<JobSortKey, (job: Job) => string | null> = {
    role: (job) => job.role,
    // Before every stage: the user has not applied yet
    stage: ({ stage }) =>
      String(stage === null ? 0 : STAGE_ORDER.indexOf(stage) + 1).padStart(2, '0'),
    sent: (job) => job.sent?.date ?? null,
    through: (job) => getThroughName(job) ?? job.viaCompanyName,
    platform: (job) => job.platformName,
    next: (job) => job.nextTaskDate,
    fit: ({ fit }) => (fit === null ? null : String(FIT_ORDER.indexOf(fit))),
  }
  return sortItems(jobs, direction, getValue[key])
}

// The person that the job goes through
export function getThroughName(job: Job): string | null {
  return job.contactName ?? job.publishedBy
}

// What a job's platform is called in the filter. A letter keeps the platforms after "all" in an object
export function getPlatformKey({ platformId }: Job): string {
  return platformId === null ? 'none' : `p${platformId}`
}

export const SENT_FILTER_LABELS = {
  all: 'בכל זמן',
  today: 'היום',
  week: 'ב-7 הימים האחרונים',
  month: 'ב-30 הימים האחרונים',
  range: 'בין תאריכים',
  none: 'עוד לא נשלח',
}
export type SentFilter = keyof typeof SENT_FILTER_LABELS

export function isSentFilter(value: string): value is SentFilter {
  return Object.hasOwn(SENT_FILTER_LABELS, value)
}

// from and to are YYYY-MM-DD, and only for a range. An empty one is open
export function matchesSent({ sent }: Job, filter: SentFilter, from: string, to: string): boolean {
  if (filter === 'all') return true
  if (sent === null || filter === 'none') return sent === null && filter === 'none'
  switch (filter) {
    case 'today':
      return sent.date === getToday()
    case 'week':
      return sent.date > addDays(-7)
    case 'month':
      return sent.date > addDays(-30)
    case 'range':
      return (from === '' || sent.date >= from) && (to === '' || sent.date <= to)
  }
}
