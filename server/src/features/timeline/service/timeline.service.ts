import { HttpError } from "../../../shared/errors/httpError.js";
import {
  deleteEvent,
  findContactEvents,
  insertContactEvent,
  updateEvent,
} from "../dal/timeline.dal.js";
import type { TimelineEvent, TimelineEventInput } from "../types/timeline.types.js";

export function listContactEvents(userId: number, contactId: number): Promise<TimelineEvent[]> {
  return findContactEvents(userId, contactId);
}

export async function addContactEvent(
  userId: number,
  contactId: number,
  input: TimelineEventInput,
): Promise<TimelineEvent> {
  const event = await insertContactEvent(userId, contactId, input);
  if (!event) throw new HttpError(404, "Contact not found");
  return event;
}

export async function editEvent(
  userId: number,
  id: number,
  input: TimelineEventInput,
): Promise<TimelineEvent> {
  const event = await updateEvent(userId, id, input);
  if (!event) throw new HttpError(404, "Event not found");
  return event;
}

export async function removeEvent(userId: number, id: number): Promise<void> {
  if (!(await deleteEvent(userId, id))) throw new HttpError(404, "Event not found");
}
