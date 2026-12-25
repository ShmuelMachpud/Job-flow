import { requestDelete, requestJson } from '../../../shared/api/request.ts'
import type { TimelineEvent, TimelineEventInput } from '../types/timeline.types.ts'

const BASE_URL = '/api/timeline'

export async function fetchContactEvents(
  contactId: number,
  signal?: AbortSignal,
): Promise<TimelineEvent[]> {
  const url = `${BASE_URL}/contacts/${contactId}`
  const body = await requestJson<{ events: TimelineEvent[] }>('GET', url, { signal })
  return body.events
}

export async function createContactEvent(
  contactId: number,
  input: TimelineEventInput,
): Promise<TimelineEvent> {
  const url = `${BASE_URL}/contacts/${contactId}`
  const body = await requestJson<{ event: TimelineEvent }>('POST', url, { body: input })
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
