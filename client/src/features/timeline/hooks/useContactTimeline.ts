import { useMemo } from 'react'
import { useCollection, type CollectionApi } from '../../../shared/hooks/useCollection.ts'
import * as timelineApi from '../api/timeline.api.ts'
import type { TimelineEvent, TimelineEventInput } from '../types/timeline.types.ts'

function createCollectionApi(contactId: number): CollectionApi<TimelineEvent, TimelineEventInput> {
  return {
    fetchAll: (signal) => timelineApi.fetchContactEvents(contactId, signal),
    create: (input) => timelineApi.createContactEvent(contactId, input),
    update: timelineApi.updateEvent,
    remove: timelineApi.deleteEvent,
    // Newest first
    compare: (a, b) => b.date.localeCompare(a.date) || b.id - a.id,
  }
}

export function useContactTimeline(contactId: number) {
  const api = useMemo(() => createCollectionApi(contactId), [contactId])
  return useCollection(api)
}
