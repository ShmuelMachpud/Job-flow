import type { JobStage } from '../../timeline/types/timeline.types.ts'
import type { Job } from '../types/jobs.types.ts'

// The stages on the way to an offer, in their usual order
export const ROUTE_STAGES = [
  'cv_ready',
  'message_sent',
  'cv_sent',
  'recruiter_call',
  'interview',
  'home_assignment',
  'offer',
] as const satisfies JobStage[]

const CLOSED_STAGES: JobStage[] = ['rejected', 'no_response', 'not_relevant']

export function isClosed({ stage }: Pick<Job, 'stage'>): boolean {
  return stage !== null && CLOSED_STAGES.includes(stage)
}
