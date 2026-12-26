import { getApiErrorText } from '../../../shared/api/errorText.ts'

export function getErrorText(err: unknown, fallback: string): string {
  return getApiErrorText(err, fallback, {
    400: 'חלק מהפרטים לא תקינים.',
    404: 'הפרסום לא קיים.',
    409: 'יש משרות שמקושרות לפרסום. אפשר לסמן אותו כלא רלוונטי, או למחוק קודם את המשרות.',
  })
}
