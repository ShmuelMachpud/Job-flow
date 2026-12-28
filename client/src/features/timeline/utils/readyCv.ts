import type { PickedCv } from '../../cvs/types/cvs.types.ts'
import type { TimelineEvent } from '../types/timeline.types.ts'

// The last CV that was prepared. The events come newest first
export function getReadyCv(events: TimelineEvent[]): PickedCv | null {
  const event = events.find(({ type, cvId }) => type === 'cv_ready' && cvId !== null)
  if (!event || event.cvId === null) return null
  return { id: event.cvId, name: event.cvName ?? '', removed: event.cvRemoved }
}
