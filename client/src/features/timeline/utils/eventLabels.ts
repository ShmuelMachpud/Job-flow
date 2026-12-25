import type {
  ContactEventType,
  EventType,
  JobStage,
  TimelineOwner,
} from '../types/timeline.types.ts'

export const JOB_STAGE_LABELS: Record<JobStage, string> = {
  message_sent: 'נשלחה הודעה',
  cv_sent: 'נשלחו קו"ח',
  recruiter_call: 'שיחה עם מגייס',
  interview: 'ראיון',
  home_assignment: 'מטלת בית',
  offer: 'הצעה',
  rejected: 'נסגרה: נדחתה',
  no_response: 'נסגרה: אין מענה',
  not_relevant: 'נסגרה: לא רלוונטי',
}

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  ...JOB_STAGE_LABELS,
  replied: 'התקבלה תשובה',
  call: 'שיחה',
  follow_up_sent: 'נשלחה הודעת המשך',
  note: 'הערה',
}

interface EventTypeGroup {
  // null when there is only one group
  title: string | null
  types: EventType[]
}

const CONTACT_EVENT_TYPES: ContactEventType[] = [
  'message_sent',
  'cv_sent',
  'replied',
  'call',
  'note',
]

// The types that each owner's events can have, in the order to show them
export const EVENT_TYPE_GROUPS: Record<TimelineOwner['type'], EventTypeGroup[]> = {
  contact: [{ title: null, types: CONTACT_EVENT_TYPES }],
  job: [
    { title: 'מעדכן את השלב', types: Object.keys(JOB_STAGE_LABELS) as JobStage[] },
    { title: 'רישום בלבד', types: ['replied', 'call', 'follow_up_sent', 'note'] },
  ],
}
