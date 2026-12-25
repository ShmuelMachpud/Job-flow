import { getApiErrorText } from '../../../shared/api/errorText.ts'

export function getErrorText(err: unknown, fallback: string): string {
  return getApiErrorText(err, fallback, {
    400: 'השם או הקישור לא תקינים.',
    404: 'הפלטפורמה כבר לא קיימת. כדאי לרענן את העמוד.',
    409: 'כבר יש פלטפורמה בשם הזה.',
  })
}
