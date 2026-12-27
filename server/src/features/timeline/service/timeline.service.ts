import { HttpError } from "../../../shared/errors/httpError.js";
import {
  deleteEvent,
  findContactEvents,
  findEvent,
  findJobEvents,
  insertContactEvent,
  insertJobEvent,
  updateEvent,
} from "../dal/timeline.dal.js";
import { checkEventCv } from "../helpers/checkEventCv.js";
import {
  CONTACT_EVENT_TYPES,
  JOB_EVENT_TYPES,
  type TimelineEvent,
  type TimelineEventInput,
} from "../types/timeline.types.js";
import { parseTimelineEventInput } from "../utils/timelineEventInput.js";

export function listContactEvents(userId: number, contactId: number): Promise<TimelineEvent[]> {
  return findContactEvents(userId, contactId);
}

export async function addContactEvent(
  userId: number,
  contactId: number,
  input: TimelineEventInput,
): Promise<TimelineEvent> {
  await checkEventCv(userId, input);
  const event = await insertContactEvent(userId, contactId, input);
  if (!event) throw new HttpError(404, "Contact not found");
  return event;
}

export function listJobEvents(userId: number, jobId: number): Promise<TimelineEvent[]> {
  return findJobEvents(userId, jobId);
}

export async function addJobEvent(
  userId: number,
  jobId: number,
  input: TimelineEventInput,
): Promise<TimelineEvent> {
  await checkEventCv(userId, input);
  const event = await insertJobEvent(userId, jobId, input);
  if (!event) throw new HttpError(404, "Job not found");
  return event;
}

// Takes the raw body, because the allowed types depend on whether the event is a job's or a contact's.
export async function editEvent(
  userId: number,
  id: number,
  body: unknown,
): Promise<TimelineEvent> {
  const current = await findEvent(userId, id);
  if (!current) throw new HttpError(404, "Event not found");

  const allowedTypes = current.jobId === null ? CONTACT_EVENT_TYPES : JOB_EVENT_TYPES;
  const input = parseTimelineEventInput(body, allowedTypes);
  await checkEventCv(userId, input);
  const event = await updateEvent(userId, id, input);
  if (!event) throw new HttpError(404, "Event not found");
  return event;
}

export async function removeEvent(userId: number, id: number): Promise<void> {
  if (!(await deleteEvent(userId, id))) throw new HttpError(404, "Event not found");
}
