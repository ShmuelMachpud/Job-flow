import type { Submission } from "../../submissions/types/submissions.types.js";

export const CONTACT_EVENT_TYPES = ["message_sent", "cv_sent", "replied", "call", "note"] as const;

// The events that set a job's stage, in the usual order. CLOSED_JOB_STAGES close the job.
export const JOB_STAGES = [
  "message_sent",
  "cv_sent",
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

// Includes every contact event type.
export type EventType = (typeof JOB_EVENT_TYPES)[number];

// The submission is how a CV or a message was sent. The other types do not have one.
export interface TimelineEventInput extends Submission {
  type: EventType;
  // YYYY-MM-DD
  date: string;
  note: string | null;
  // The CV that was sent. Only a 'cv_sent' event can have one.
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
