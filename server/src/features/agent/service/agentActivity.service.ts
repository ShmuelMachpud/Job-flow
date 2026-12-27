import { HttpError } from "../../../shared/errors/httpError.js";
import { listJobs } from "../../jobs/service/jobs.service.js";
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
import { CLOSED_JOB_STAGES, CONTACT_EVENT_TYPES, JOB_RECORD_TYPES } from "../../timeline/types/timeline.types.js";
import { parseTimelineEventInput } from "../../timeline/utils/timelineEventInput.js";
import type {
  AgentEventChanges,
  AgentNewEvent,
  AgentTaskChanges,
  AgentTaskCompletion,
} from "../types/agent.types.js";
import { getLink } from "../utils/recordLinks.js";
import { getToday } from "../../../shared/utils/today.js";

export async function recordEvent(
  userId: number,
  { jobId, contactId, ...fields }: AgentNewEvent,
) {
  const owner = getOwner(jobId, contactId);
  const body = { date: getToday(), ...fields };
  const event =
    owner.kind === "jobs"
      ? await addJobEvent(userId, owner.id, parseTimelineEventInput(body, JOB_RECORD_TYPES))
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
  const task = await addTask(userId, parseTaskInput(input));
  const note = await getJobReminder(userId, task);
  return { task, ...(note && { note }) };
}

export async function updateTask(userId: number, { id, ...changes }: AgentTaskChanges) {
  const current: TaskInput | undefined = (await listTasks(userId)).find((task) => task.id === id);
  if (!current) throw new HttpError(404, "Task not found");
  // A task that moves to a job leaves its contact, and the other way around.
  const owner = {
    jobId: changes.contactId != null ? null : current.jobId,
    contactId: changes.jobId != null ? null : current.contactId,
  };
  const input = parseTaskInput({ ...current, ...owner, ...changes });
  return { task: await editTask(userId, id, input) };
}

export async function finishTask(userId: number, { id, event }: AgentTaskCompletion) {
  return { task: await completeTask(userId, id, event && { date: getToday(), ...event }) };
}

// A task that is linked only to a contact does not show on the job that it is about.
async function getJobReminder(userId: number, { contactId }: TaskInput): Promise<string | null> {
  if (contactId === null) return null;
  const jobs = (await listJobs(userId)).filter(
    (job) =>
      job.contactId === contactId && !CLOSED_JOB_STAGES.some((stage) => stage === job.stage),
  );
  if (jobs.length === 0) return null;
  const list = jobs.map(({ id, role }) => `id ${id}, ${role}`).join("; ");
  return `This contact has open jobs (${list}). If the task is about one of them, send update_task with its jobId`;
}

function getOwner(
  jobId: number | undefined,
  contactId: number | undefined,
): { kind: "jobs" | "contacts"; id: number } {
  if (jobId !== undefined && contactId === undefined) return { kind: "jobs", id: jobId };
  if (contactId !== undefined && jobId === undefined) return { kind: "contacts", id: contactId };
  throw new HttpError(400, "Send a jobId or a contactId, and not both");
}
