export const EVENT_TYPES = ["message_sent", "cv_sent", "replied", "call", "note"] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export interface TimelineEventInput {
  type: EventType;
  // YYYY-MM-DD
  date: string;
  note: string | null;
}

export interface TimelineEvent extends TimelineEventInput {
  id: number;
  contactId: number;
}
