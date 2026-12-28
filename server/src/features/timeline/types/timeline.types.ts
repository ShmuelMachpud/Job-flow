import type { Submission } from "../../submissions/types/submissions.types.js";

// A LinkedIn connection request that the user sent, and its approval. They set the contact's LinkedIn status.
export const CONNECTION_EVENT_TYPES = ["connection_requested", "connection_accepted"] as const;
export type ConnectionEventType = (typeof CONNECTION_EVENT_TYPES)[number];

export const CONTACT_EVENT_TYPES = [
  "message_sent",
  "cv_sent",
  "replied",
  "call",
  "note",
  ...CONNECTION_EVENT_TYPES,
] as const;

// The events that set a job's stage, in the usual order. CLOSED_JOB_STAGES close the job.
export const JOB_STAGES = [
  "cv_ready",
  "message_sent",
  "cv_sent",
  "cv_received",
  "recruiter_call",
  "interview",
  "home_assignment",
  "offer",
  "rejected",
  "no_response",
  "not_relevant",
] as const;
export type JobStage = (typeof JOB_STAGES)[number];

export const CLOSED_JOB_STAGES: readonly JobStage[] = ["rejected", "no_response", "not_relevant"];

// The types after the stages are only recorded, and do not change the job's stage.
export const JOB_EVENT_TYPES = [...JOB_STAGES, "replied", "call", "follow_up_sent", "note"] as const;

// What can be recorded on a job. A connection event is then added to the job's contact.
export const JOB_RECORD_TYPES = [...JOB_EVENT_TYPES, ...CONNECTION_EVENT_TYPES] as const;

export type EventType = (typeof JOB_RECORD_TYPES)[number];

// The submission is how a CV or a message was sent. The other types do not have one.
export interface TimelineEventInput extends Submission {
  type: EventType;
  // YYYY-MM-DD
  date: string;
  note: string | null;
  // The CV that was sent, or that is ready to be. Only 'cv_sent' and 'cv_ready' events can have one.
  cvId: number | null;
}

// Belongs to a contact or to a job, never to both.
export interface TimelineEvent extends TimelineEventInput {
  id: number;
  contactId: number | null;
  jobId: number | null;
  jobRole: string | null;
  cvName: string | null;
  // Whether the CV is no longer in the user's list. Its file can still be opened.
  cvRemoved: boolean;
}
