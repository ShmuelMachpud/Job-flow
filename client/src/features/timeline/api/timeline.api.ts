import { requestDelete, requestJson } from '../../../shared/api/request.ts'
import type {
  NewTimelineEventInput,
  TimelineEvent,
  TimelineEventInput,
  TimelineOwner,
} from '../types/timeline.types.ts'

const BASE_URL = '/api/timeline'

function getOwnerUrl({ type, id }: TimelineOwner): string {
  return `${BASE_URL}/${type === 'job' ? 'jobs' : 'contacts'}/${id}`
}

export async function fetchEvents(
  owner: TimelineOwner,
  signal?: AbortSignal,
): Promise<TimelineEvent[]> {
  const body = await requestJson<{ events: TimelineEvent[] }>('GET', getOwnerUrl(owner), {
    signal,
  })
  return body.events
}

export async function createEvent(
  owner: TimelineOwner,
  input: NewTimelineEventInput,
): Promise<TimelineEvent> {
  const body = await requestJson<{ event: TimelineEvent }>('POST', getOwnerUrl(owner), {
    body: input,
  })
  return body.event
}

export async function updateEvent(id: number, input: TimelineEventInput): Promise<TimelineEvent> {
  const body = await requestJson<{ event: TimelineEvent }>('PUT', `${BASE_URL}/${id}`, {
    body: input,
  })
  return body.event
}

export async function deleteEvent(id: number): Promise<void> {
  await requestDelete(`${BASE_URL}/${id}`)
}
