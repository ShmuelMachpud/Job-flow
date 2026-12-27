import { getApiErrorText } from '../../../shared/api/errorText.ts'

export function getErrorText(err: unknown, fallback: string): string {
  return getApiErrorText(err, fallback, {
    400: 'חלק מהפרטים לא תקינים.',
    404: 'המשימה כבר לא קיימת. כדאי לרענן את העמוד.',
    409: 'המשימה כבר סומנה כבוצעה. כדאי לרענן את העמוד.',
  })
}
