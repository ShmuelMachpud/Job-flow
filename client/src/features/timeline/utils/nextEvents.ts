import type { EventType, JobStage } from '../types/timeline.types.ts'

const AFTER_CLOSING: EventType[] = ['replied', 'recruiter_call', 'interview', 'note']

// What usually happens after each stage, the most likely first
const NEXT_EVENTS: Record<JobStage, EventType[]> = {
  cv_ready: ['cv_sent', 'message_sent', 'not_relevant'],
  message_sent: ['replied', 'cv_sent', 'recruiter_call', 'follow_up_sent', 'no_response'],
  cv_sent: ['cv_received', 'recruiter_call', 'interview', 'follow_up_sent', 'rejected', 'no_response'],
  cv_received: ['recruiter_call', 'interview', 'follow_up_sent', 'rejected', 'no_response'],
  recruiter_call: ['interview', 'home_assignment', 'follow_up_sent', 'rejected', 'no_response'],
  interview: ['interview', 'home_assignment', 'offer', 'rejected', 'follow_up_sent'],
  home_assignment: ['interview', 'offer', 'rejected', 'follow_up_sent'],
  offer: ['call', 'note', 'not_relevant'],
  rejected: AFTER_CLOSING,
  no_response: AFTER_CLOSING,
  not_relevant: AFTER_CLOSING,
}

// stage is null before the user applied
export function getNextEvents(stage: JobStage | null): EventType[] {
  return stage === null
    ? ['cv_sent', 'message_sent', 'cv_ready', 'not_relevant']
    : NEXT_EVENTS[stage]
}
