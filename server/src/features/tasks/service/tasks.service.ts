import { withTransaction } from "../../../shared/db/db.js";
import { HttpError } from "../../../shared/errors/httpError.js";
import { isOwnContact } from "../../contacts/service/contacts.service.js";
import { isOwnJob } from "../../jobs/service/jobs.service.js";
import { insertContactEvent, insertJobEvent } from "../../timeline/dal/timeline.dal.js";
import { checkEventCv } from "../../timeline/helpers/checkEventCv.js";
import {
  CONTACT_EVENT_TYPES,
  JOB_EVENT_TYPES,
  type TimelineEventInput,
} from "../../timeline/types/timeline.types.js";
import { parseTimelineEventInput } from "../../timeline/utils/timelineEventInput.js";
import {
  deleteTask,
  findTask,
  findTasks,
  insertTask,
  markTaskDone,
  markTaskOpen,
  updateTask,
} from "../dal/tasks.dal.js";
import type { Task, TaskInput } from "../types/tasks.types.js";

export function listTasks(userId: number): Promise<Task[]> {
  return findTasks(userId);
}

export async function addTask(userId: number, input: TaskInput): Promise<Task> {
  await checkOwner(userId, input);
  return getTask(userId, await insertTask(userId, input));
}

export async function editTask(userId: number, id: number, input: TaskInput): Promise<Task> {
  await checkOwner(userId, input);
  await updateTask(userId, id, input);
  return getTask(userId, id);
}

// eventBody is what to record in the timeline of the task's job or contact, or null to record nothing. It comes
// raw, because the allowed types depend on which of them the task has.
export async function completeTask(userId: number, id: number, eventBody: unknown): Promise<Task> {
  const task = await getTask(userId, id);
  const event = eventBody == null ? null : parseTaskEvent(task, eventBody);
  if (event) await checkEventCv(userId, event);

  await withTransaction(async (client) => {
    // Without this, a second click would record the event twice.
    if (!(await markTaskDone(client, userId, id))) {
      throw new HttpError(409, "The task is already done");
    }
    if (!event) return;
    const added =
      task.jobId !== null
        ? await insertJobEvent(userId, task.jobId, event, client)
        : await insertContactEvent(userId, task.contactId!, event, client);
    if (!added) throw new HttpError(404, "Task not found");
  });
  return getTask(userId, id);
}

// An event that was recorded with the task stays in the timeline.
export async function reopenTask(userId: number, id: number): Promise<Task> {
  await markTaskOpen(userId, id);
  return getTask(userId, id);
}

export async function removeTask(userId: number, id: number): Promise<void> {
  if (!(await deleteTask(userId, id))) throw new HttpError(404, "Task not found");
}

async function getTask(userId: number, id: number): Promise<Task> {
  const task = await findTask(userId, id);
  // The same answer for a missing task and for another user's task.
  if (!task) throw new HttpError(404, "Task not found");
  return task;
}

function parseTaskEvent(task: Task, body: unknown): TimelineEventInput {
  if (task.jobId === null && task.contactId === null) {
    throw new HttpError(400, "A task without a job or a contact has no timeline");
  }
  return parseTimelineEventInput(body, task.jobId === null ? CONTACT_EVENT_TYPES : JOB_EVENT_TYPES);
}

// The foreign keys alone would accept another user's job or contact.
async function checkOwner(userId: number, { jobId, contactId }: TaskInput): Promise<void> {
  if (jobId !== null && !(await isOwnJob(userId, jobId))) {
    throw new HttpError(400, "jobId does not match a job");
  }
  if (contactId !== null && !(await isOwnContact(userId, contactId))) {
    throw new HttpError(400, "contactId does not match a contact");
  }
}
