import { useMemo } from 'react'
import { useCollection, type CollectionApi } from '../../../shared/hooks/useCollection.ts'
import * as timelineApi from '../api/timeline.api.ts'
import type {
  NewTimelineEventInput,
  TimelineEvent,
  TimelineEventInput,
  TimelineOwner,
} from '../types/timeline.types.ts'

function createCollectionApi(
  owner: TimelineOwner,
): CollectionApi<TimelineEvent, NewTimelineEventInput, TimelineEventInput> {
  return {
    fetchAll: (signal) => timelineApi.fetchEvents(owner, signal),
    create: (input) => timelineApi.createEvent(owner, input),
    update: timelineApi.updateEvent,
    remove: timelineApi.deleteEvent,
    // Newest first
    compare: (a, b) => b.date.localeCompare(a.date) || b.id - a.id,
  }
}

export function useTimeline({ type, id }: TimelineOwner) {
  const api = useMemo(() => createCollectionApi({ type, id }), [type, id])
  return useCollection(api)
}
