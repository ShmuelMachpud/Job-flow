import { HttpError } from "../../../shared/errors/httpError.js";
import { addTask, completeTask, editTask, listTasks } from "../../tasks/service/tasks.service.js";
import type { TaskInput } from "../../tasks/types/tasks.types.js";
import { parseTaskInput } from "../../tasks/utils/taskInput.js";
import {
  addContactEvent,
  addJobEvent,
  editEvent,
  listContactEvents,
  listJobEvents,
} from "../../timeline/service/timeline.service.js";
import { CONTACT_EVENT_TYPES, JOB_EVENT_TYPES } from "../../timeline/types/timeline.types.js";
import { parseTimelineEventInput } from "../../timeline/utils/timelineEventInput.js";
import type {
  AgentEventChanges,
  AgentNewEvent,
  AgentTaskChanges,
  AgentTaskCompletion,
} from "../types/agent.types.js";
import { getLink } from "../utils/recordLinks.js";
import { getToday } from "../utils/today.js";

export async function recordEvent(
  userId: number,
  { jobId, contactId, ...fields }: AgentNewEvent,
) {
  const owner = getOwner(jobId, contactId);
  const body = { date: getToday(), ...fields };
  const event =
    owner.kind === "jobs"
      ? await addJobEvent(userId, owner.id, parseTimelineEventInput(body, JOB_EVENT_TYPES))
      : await addContactEvent(userId, owner.id, parseTimelineEventInput(body, CONTACT_EVENT_TYPES));
  return { link: getLink(owner.kind, owner.id), event };
}

export async function updateEvent(
  userId: number,
  { jobId, contactId, id, ...changes }: AgentEventChanges,
) {
  const owner = getOwner(jobId, contactId);
  const events =
    owner.kind === "jobs"
      ? await listJobEvents(userId, owner.id)
      : await listContactEvents(userId, owner.id);
  const current = events.find((event) => event.id === id);
  if (!current) throw new HttpError(404, "Event not found");
  return {
    link: getLink(owner.kind, owner.id),
    event: await editEvent(userId, id, { ...current, ...changes }),
  };
}

export async function addNewTask(userId: number, input: unknown) {
  return { task: await addTask(userId, parseTaskInput(input)) };
}

export async function updateTask(userId: number, { id, ...changes }: AgentTaskChanges) {
  const current: TaskInput | undefined = (await listTasks(userId)).find((task) => task.id === id);
  if (!current) throw new HttpError(404, "Task not found");
  return { task: await editTask(userId, id, parseTaskInput({ ...current, ...changes })) };
}

export async function finishTask(userId: number, { id, event }: AgentTaskCompletion) {
  return { task: await completeTask(userId, id, event && { date: getToday(), ...event }) };
}

function getOwner(
  jobId: number | undefined,
  contactId: number | undefined,
): { kind: "jobs" | "contacts"; id: number } {
  if (jobId !== undefined && contactId === undefined) return { kind: "jobs", id: jobId };
  if (contactId !== undefined && jobId === undefined) return { kind: "contacts", id: contactId };
  throw new HttpError(400, "Send a jobId or a contactId, and not both");
}
