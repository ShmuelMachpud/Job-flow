import { formatDate, formatDayLetter, formatDayName } from '../../../shared/utils/date.ts'
import type { GoalPeriod } from '../types/goals.types.ts'
import type { GroupPeriod } from './goalGroups.ts'

const DAY_MS = 86_400_000

// יום ראשון, 27.12.2026 or 20.12.2026 עד 26.12.2026
export function formatPeriod(period: GoalPeriod, startDate: string): string {
  if (period === 'day') return `${formatDayName(startDate)}, ${formatDate(startDate)}`
  const end = new Date(Date.parse(startDate) + 6 * DAY_MS).toISOString().slice(0, 10)
  return `${formatDate(startDate)} עד ${formatDate(end)}`
}

// For below a narrow bar: the day's letter, or the day and month that the week starts on
export function formatShortPeriod(period: GoalPeriod, startDate: string): string {
  if (period === 'day') return formatDayLetter(startDate)
  return formatDate(startDate).split('.').slice(0, 2).join('.')
}

// היעד הושג ב-3 מתוך 7 ימים
export function describeHistory(period: GoalPeriod, history: GroupPeriod[]): string {
  const reached = history.filter(({ percent }) => percent >= 100).length
  if (history.length === 1) {
    return `היעד ${reached === 1 ? 'הושג' : 'לא הושג'} ${period === 'day' ? 'ביום הקודם' : 'בשבוע הקודם'}`
  }
  return `היעד הושג ב-${reached} מתוך ${history.length} ${period === 'day' ? 'ימים' : 'שבועות'}`
}
