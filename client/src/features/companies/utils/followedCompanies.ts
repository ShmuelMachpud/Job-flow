import { formatPastDate } from '../../../shared/utils/date.ts'
import { sortItems, type Sort } from '../../../shared/utils/sort.ts'
import type { Company } from '../types/companies.types.ts'

export interface FollowedCompany extends Company {
  careersUrl: string
}

export const FOLLOWED_SORT_KEYS = ['name', 'checked', 'careers', 'action'] as const
export type FollowedSortKey = (typeof FOLLOWED_SORT_KEYS)[number]

// Those that wait the longest come first
export const DEFAULT_FOLLOWED_SORT: Sort<FollowedSortKey> = { key: 'checked', direction: 'asc' }

export function isFollowed(company: Company): company is FollowedCompany {
  return company.careersUrl !== null
}

export function sortFollowed(
  companies: FollowedCompany[],
  { key, direction }: Sort<FollowedSortKey>,
): FollowedCompany[] {
  // A company that was never checked waits longer than any date. The other columns have no order.
  return sortItems(companies, direction, (company) =>
    key === 'name' ? company.name : (company.lastCheckedDate ?? ''),
  )
}

export function formatLastChecked(date: string | null): string {
  return date === null ? 'עוד לא נבדק' : formatPastDate(date)
}
