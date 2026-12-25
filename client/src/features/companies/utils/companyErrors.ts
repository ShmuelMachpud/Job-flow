import { getApiErrorText } from '../../../shared/api/errorText.ts'

export function getErrorText(err: unknown, fallback: string): string {
  return getApiErrorText(err, fallback, {
    400: 'חלק מהפרטים לא תקינים.',
    404: 'החברה כבר לא קיימת. כדאי לרענן את העמוד.',
    409: 'כבר יש חברה בשם הזה.',
  })
}
