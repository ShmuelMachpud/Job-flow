import type { Submission } from '../../submissions/types/submissions.types.ts'

// A LinkedIn connection request that the user sent, and its approval. They set the contact's LinkedIn status.
export type ConnectionEventType = 'connection_requested' | 'connection_accepted'

export type ContactEventType =
  'message_sent' | 'cv_sent' | 'replied' | 'call' | 'note' | ConnectionEventType

// The events that set a job's stage
export type JobStage =
  | 'cv_ready'
  | 'message_sent'
  | 'cv_sent'
  | 'cv_received'
  | 'recruiter_call'
  | 'interview'
  | 'home_assignment'
  | 'offer'
  | 'rejected'
  | 'no_response'
  | 'not_relevant'

// The stages that close a job
export const CLOSED_STAGES: JobStage[] = ['rejected', 'no_response', 'not_relevant']

export type EventType = JobStage | ContactEventType | 'follow_up_sent'

// The submission is how a CV or a message was sent. The other types do not have one
export interface TimelineEventInput extends Submission {
  type: EventType
  // YYYY-MM-DD
  date: string
  note: string | null
  // The CV that was sent, or that is ready to be. Only 'cv_sent' and 'cv_ready' events can have one
  cvId: number | null
}

export interface NewTimelineEventInput extends TimelineEventInput {
  // Marks the job's open tasks as done. Only for an event that closes the job
  finishTasks?: boolean
}

// Belongs to a contact or to a job, never to both. A job's timeline also has its contact's connection events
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
