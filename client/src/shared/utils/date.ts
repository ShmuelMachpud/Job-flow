// Dates with no time are kept as YYYY-MM-DD, as the server and date inputs use them

export function getToday(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

// 2026-01-05 becomes 5.1.2026
export function formatDate(date: string): string {
  return date.split('-').map(Number).reverse().join('.')
}
