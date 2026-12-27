import type { Submission } from '../../submissions/types/submissions.types.ts'

export type ContactEventType = 'message_sent' | 'cv_sent' | 'replied' | 'call' | 'note'

// The events that set a job's stage
export type JobStage =
  | 'message_sent'
  | 'cv_sent'
  | 'recruiter_call'
  | 'interview'
  | 'home_assignment'
  | 'offer'
  | 'rejected'
  | 'no_response'
  | 'not_relevant'

export type EventType = JobStage | ContactEventType | 'follow_up_sent'

// The submission is how a CV or a message was sent. The other types do not have one
export interface TimelineEventInput extends Submission {
  type: EventType
  // YYYY-MM-DD
  date: string
  note: string | null
  // The CV that was sent. Only a 'cv_sent' event can have one
  cvId: number | null
}

// Belongs to a contact or to a job, never to both
export interface TimelineEvent extends TimelineEventInput {
  id: number
  contactId: number | null
  jobId: number | null
  jobRole: string | null
  cvName: string | null
  // Whether the CV is no longer in the user's list. Its file can still be opened
  cvRemoved: boolean
}

// Whose timeline to show
export interface TimelineOwner {
  type: 'contact' | 'job'
  id: number
}
