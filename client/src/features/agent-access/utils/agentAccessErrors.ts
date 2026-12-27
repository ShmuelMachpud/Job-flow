import { getApiErrorText } from '../../../shared/api/errorText.ts'

export function getErrorText(err: unknown, fallback: string): string {
  return getApiErrorText(err, fallback, {
    400: 'בקשת החיבור לא תקינה. כדאי להתחיל שוב מהסוכן.',
    404: 'הסוכן כבר לא מחובר. כדאי לרענן את העמוד.',
  })
}
