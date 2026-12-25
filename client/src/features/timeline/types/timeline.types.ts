export type EventType = 'message_sent' | 'cv_sent' | 'replied' | 'call' | 'note'

export interface TimelineEventInput {
  type: EventType
  // YYYY-MM-DD
  date: string
  note: string | null
}

export interface TimelineEvent extends TimelineEventInput {
  id: number
  contactId: number
}
