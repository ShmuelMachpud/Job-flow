import { ApiError } from '../../../shared/api/apiError.ts'

export function getErrorText(err: unknown, fallback: string): string {
  if (err instanceof ApiError) {
    if (err.status === 400) return 'השם או הקישור לא תקינים.'
    if (err.status === 401) return 'ההתחברות פגה. צריך לרענן את העמוד ולהתחבר שוב.'
    if (err.status === 404) return 'הפלטפורמה כבר לא קיימת. כדאי לרענן את העמוד.'
    if (err.status === 409) return 'כבר יש פלטפורמה בשם הזה.'
  }
  return fallback
}
