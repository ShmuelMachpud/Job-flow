import { getApiErrorText } from '../../../shared/api/errorText.ts'

export function getErrorText(err: unknown, fallback: string): string {
  return getApiErrorText(err, fallback, {
    400: 'חלק מהפרטים לא תקינים.',
    404: 'הרישום כבר לא קיים. כדאי לרענן את העמוד.',
  })
}
