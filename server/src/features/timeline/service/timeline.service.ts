import { withTransaction, type Queryable } from "../../../shared/db/db.js";
import { HttpError } from "../../../shared/errors/httpError.js";
import { markJobTasksDone } from "../../tasks/dal/tasks.dal.js";
import {
  deleteEvent,
  findContactEvents,
  findEvent,
  findJobContactId,
  findJobEvents,
  insertContactEvent,
  insertJobEvent,
  updateEvent,
} from "../dal/timeline.dal.js";
import { checkEventCv } from "../helpers/checkEventCv.js";
import { applyConnectionEvent, revertConnectionEvent } from "../helpers/connectionStatus.js";
import {
  CLOSED_JOB_STAGES,
  CONTACT_EVENT_TYPES,
  JOB_EVENT_TYPES,
  type TimelineEvent,
  type TimelineEventInput,
} from "../types/timeline.types.js";
import { isConnectionEvent } from "../utils/connectionEvent.js";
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
  return withTransaction((db) => recordContactEvent(userId, contactId, input, db));
}

// Part of a larger change. The caller checks the event's CV first.
export async function recordContactEvent(
  userId: number,
  contactId: number,
  input: TimelineEventInput,
  db: Queryable,
): Promise<TimelineEvent> {
  const event = await insertContactEvent(userId, contactId, input, db);
  if (!event) throw new HttpError(404, "Contact not found");
  await applyConnectionEvent(db, userId, event);
  return event;
}

export function listJobEvents(userId: number, jobId: number): Promise<TimelineEvent[]> {
  return findJobEvents(userId, jobId);
}

// finishTasks also marks the job's open tasks as done, for an event that closes the job.
export async function addJobEvent(
  userId: number,
  jobId: number,
  input: TimelineEventInput,
  finishTasks = false,
): Promise<TimelineEvent> {
  if (finishTasks && !CLOSED_JOB_STAGES.some((stage) => stage === input.type)) {
    throw new HttpError(400, "finishTasks needs an event that closes the job");
  }
  await checkEventCv(userId, input);
  return withTransaction(async (db) => {
    const event = await recordJobEvent(userId, jobId, input, db);
    if (finishTasks) await markJobTasksDone(db, userId, jobId);
    return event;
  });
}

// Part of a larger change. The caller checks the event's CV first.
export async function recordJobEvent(
  userId: number,
  jobId: number,
  input: TimelineEventInput,
  db: Queryable,
): Promise<TimelineEvent> {
  // A connection is with a person, so it stays in their history also without the job.
  if (isConnectionEvent(input.type)) {
    const contactId = await findJobContactId(userId, jobId, db);
    if (contactId === null) {
      throw new HttpError(400, "A connection event needs a job that has a contact");
    }
    return recordContactEvent(userId, contactId, input, db);
  }
  const event = await insertJobEvent(userId, jobId, input, db);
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
  return withTransaction(async (db) => {
    const event = await updateEvent(userId, id, input, db);
    if (!event) throw new HttpError(404, "Event not found");
    if (event.type !== current.type) {
      await revertConnectionEvent(db, userId, current);
      await applyConnectionEvent(db, userId, event);
    }
    return event;
  });
}

export async function removeEvent(userId: number, id: number): Promise<void> {
  const current = await findEvent(userId, id);
  await withTransaction(async (db) => {
    if (!current || !(await deleteEvent(userId, id, db))) {
      throw new HttpError(404, "Event not found");
    }
    await revertConnectionEvent(db, userId, current);
  });
}
