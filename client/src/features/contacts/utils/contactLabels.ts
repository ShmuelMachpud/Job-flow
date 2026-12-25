import type { ContactType, LinkedinStatus } from '../types/contacts.types.ts'

export const CONTACT_TYPE_LABELS: Record<ContactType, string> = {
  hiring_manager: 'מנהל מגייס',
  company_recruiter: 'מגייס בחברה',
  external_recruiter: 'מגייס חיצוני',
  employee_or_acquaintance: 'עובד בחברה או מכר',
}

export const LINKEDIN_STATUS_LABELS: Record<LinkedinStatus, string> = {
  not_connected: 'לא מחוברים',
  requested: 'נשלחה בקשת חיבור',
  connected: 'מחוברים',
}
