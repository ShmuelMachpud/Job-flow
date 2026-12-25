import type { EventType } from '../types/timeline.types.ts'

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  message_sent: 'נשלחה הודעה',
  cv_sent: 'נשלחו קו"ח',
  replied: 'התקבלה תשובה',
  call: 'שיחה',
  note: 'הערה',
}
