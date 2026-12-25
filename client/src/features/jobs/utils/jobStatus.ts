import type { JobStage } from '../../timeline/types/timeline.types.ts'
import type { Job } from '../types/jobs.types.ts'

const CLOSED_STAGES: JobStage[] = ['rejected', 'no_response', 'not_relevant']

export function isClosed({ stage }: Job): boolean {
  return stage !== null && CLOSED_STAGES.includes(stage)
}
