import { getApiErrorText } from '../../../shared/api/errorText.ts'

export function getErrorText(err: unknown, fallback: string): string {
  return getApiErrorText(err, fallback, {
    400: 'השם או הקובץ לא תקינים.',
    404: 'הקובץ כבר לא קיים. כדאי לרענן את העמוד.',
    409: 'כבר יש קורות חיים בשם הזה.',
    413: 'הקובץ גדול מדי. אפשר להעלות עד 5MB.',
    415: 'אפשר להעלות רק קובץ PDF או Word תקין.',
  })
}
