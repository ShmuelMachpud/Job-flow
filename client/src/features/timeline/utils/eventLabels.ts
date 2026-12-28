import type {
  ConnectionEventType,
  ContactEventType,
  EventType,
  JobStage,
  TimelineOwner,
} from '../types/timeline.types.ts'

export const JOB_STAGE_LABELS: Record<JobStage, string> = {
  cv_ready: 'מוכן לשליחה',
  message_sent: 'נשלחה הודעה',
  cv_sent: 'נשלחו קו"ח',
  cv_received: 'קו"ח התקבלו',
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
  connection_requested: 'נשלחה בקשת חיבור',
  connection_accepted: 'בקשת החיבור אושרה',
}

interface EventTypeGroup {
  // null when there is only one group
  title: string | null
  types: EventType[]
}

const CONNECTION_EVENT_TYPES: ConnectionEventType[] = [
  'connection_requested',
  'connection_accepted',
]

const CONTACT_EVENT_TYPES: ContactEventType[] = [
  'message_sent',
  'cv_sent',
  'replied',
  'call',
  'note',
  ...CONNECTION_EVENT_TYPES,
]

// The types that each owner's events can have, in the order to show them. The connection types on a job are
// recorded for its contact.
export function getEventTypeGroups(
  ownerType: TimelineOwner['type'],
  withConnection: boolean,
): EventTypeGroup[] {
  if (ownerType === 'contact') return [{ title: null, types: CONTACT_EVENT_TYPES }]
  return [
    { title: 'מעדכן את השלב', types: Object.keys(JOB_STAGE_LABELS) as JobStage[] },
    {
      title: 'בלי לשנות את השלב',
      types: [
        'replied',
        'call',
        'follow_up_sent',
        'note',
        ...(withConnection ? CONNECTION_EVENT_TYPES : []),
      ],
    },
  ]
}
