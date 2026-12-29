// Dates with no time are kept as YYYY-MM-DD, as the server and date inputs use them

export function getToday(): string {
  return toDateText(new Date())
}

export function getTomorrow(): string {
  return addDays(1)
}

function toDateText(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

// 2026-01-05 becomes 5.1.2026
export function formatDate(date: string): string {
  return date.split('-').map(Number).reverse().join('.')
}

// These dates have no time, so they are read and written as UTC
const dayName = new Intl.DateTimeFormat('he', { weekday: 'long', timeZone: 'UTC' })
const dayLetter = new Intl.DateTimeFormat('he', { weekday: 'narrow', timeZone: 'UTC' })
const dayAndMonth = new Intl.DateTimeFormat('he', {
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
})

// יום ראשון
export function formatDayName(date: string): string {
  return dayName.format(Date.parse(date))
}

export function formatDayLetter(date: string): string {
  return dayLetter.format(Date.parse(date))
}

// 5 בינואר
export function formatDayAndMonth(date: string): string {
  return dayAndMonth.format(Date.parse(date))
}

// The date that many days from today
export function addDays(days: number): string {
  const now = new Date()
  return toDateText(new Date(now.getFullYear(), now.getMonth(), now.getDate() + days))
}

// null for a future date
export function formatDaysAgo(date: string): string | null {
  const days = Math.round((Date.parse(getToday()) - Date.parse(date)) / 86_400_000)
  if (days < 0) return null
  if (days === 0) return 'היום'
  if (days === 1) return 'אתמול'
  return days === 2 ? 'לפני יומיים' : `לפני ${days} ימים`
}

// 5.1.2026 (אתמול). A future date is only the date
export function formatPastDate(date: string): string {
  const ago = formatDaysAgo(date)
  return ago === null ? formatDate(date) : `${formatDate(date)} (${ago})`
}
