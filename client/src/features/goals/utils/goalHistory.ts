import { formatDate } from '../../../shared/utils/date.ts'
import type { GoalPeriod, PastPeriod } from '../types/goals.types.ts'

const DAY_MS = 86_400_000

// The dates have no time, so they are read and written as UTC
const dayName = new Intl.DateTimeFormat('he', { weekday: 'long', timeZone: 'UTC' })
const dayLetter = new Intl.DateTimeFormat('he', { weekday: 'narrow', timeZone: 'UTC' })

export function isReached({ done, target }: Pick<PastPeriod, 'done' | 'target'>): boolean {
  return done >= target
}

export function getPercent({ done, target }: Pick<PastPeriod, 'done' | 'target'>): number {
  return Math.min(100, (done / target) * 100)
}

// יום ראשון, 27.12.2026 or 20.12.2026 עד 26.12.2026
export function formatPeriod(period: GoalPeriod, startDate: string): string {
  if (period === 'day') return `${dayName.format(Date.parse(startDate))}, ${formatDate(startDate)}`
  const end = new Date(Date.parse(startDate) + 6 * DAY_MS).toISOString().slice(0, 10)
  return `${formatDate(startDate)} עד ${formatDate(end)}`
}

// For below a narrow bar: the day's letter, or the day and month that the week starts on
export function formatShortPeriod(period: GoalPeriod, startDate: string): string {
  if (period === 'day') return dayLetter.format(Date.parse(startDate))
  return formatDate(startDate).split('.').slice(0, 2).join('.')
}

// הושג ב-3 מתוך 7 ימים
export function describeHistory(period: GoalPeriod, history: PastPeriod[]): string {
  const reached = history.filter(isReached).length
  if (history.length === 1) {
    const subject = period === 'day' ? 'ביום הקודם' : 'בשבוע הקודם'
    return `${reached === 1 ? 'הושג' : 'לא הושג'} ${subject}`
  }
  return `הושג ב-${reached} מתוך ${history.length} ${period === 'day' ? 'ימים' : 'שבועות'}`
}
