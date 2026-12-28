// Dates with no time are kept as YYYY-MM-DD, as the server and date inputs use them

export function getToday(): string {
  return toDateText(new Date())
}

export function getTomorrow(): string {
  const now = new Date()
  return toDateText(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1))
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

// 5.1.2026 (אתמול). A future date is only the date
export function formatPastDate(date: string): string {
  const days = Math.round((Date.parse(getToday()) - Date.parse(date)) / 86_400_000)
  if (days < 0) return formatDate(date)
  const ago =
    days === 0 ? 'היום' : days === 1 ? 'אתמול' : days === 2 ? 'לפני יומיים' : `לפני ${days} ימים`
  return `${formatDate(date)} (${ago})`
}
