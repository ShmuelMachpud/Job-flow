import { withTransaction } from "../../../shared/db/db.js";
import { HttpError } from "../../../shared/errors/httpError.js";
import { isOwnCompany } from "../../companies/service/companies.service.js";
import { isOwnContact } from "../../contacts/service/contacts.service.js";
import { isOwnPlatform } from "../../platforms/service/platforms.service.js";
import { insertJobEvent } from "../../timeline/dal/timeline.dal.js";
import type { TimelineEventInput } from "../../timeline/types/timeline.types.js";
import { deleteJob, findJob, findJobs, insertJob, updateJob } from "../dal/jobs.dal.js";
import type { Job, JobInput } from "../types/jobs.types.js";

export function listJobs(userId: number): Promise<Job[]> {
  return findJobs(userId);
}

export async function getJob(userId: number, id: number): Promise<Job> {
  const job = await findJob(userId, id);
  // The same answer for a missing job and for another user's job.
  if (!job) throw new HttpError(404, "Job not found");
  return job;
}

export async function addJob(
  userId: number,
  input: JobInput,
  firstEvent: TimelineEventInput | null,
): Promise<Job> {
  await checkLinks(userId, input);
  const id = await withTransaction(async (client) => {
    const jobId = await insertJob(client, userId, input);
    if (firstEvent) await insertJobEvent(userId, jobId, firstEvent, client);
    return jobId;
  });
  return getJob(userId, id);
}

export async function editJob(userId: number, id: number, input: JobInput): Promise<Job> {
  await checkLinks(userId, input);
  await updateJob(userId, id, input);
  return getJob(userId, id);
}

export async function removeJob(userId: number, id: number): Promise<void> {
  if (!(await deleteJob(userId, id))) throw new HttpError(404, "Job not found");
}

// The foreign keys alone would accept another user's company, contact or platform.
async function checkLinks(userId: number, input: JobInput): Promise<void> {
  const { companyId, contactId, platformId } = input;
  if (companyId !== null && !(await isOwnCompany(userId, companyId))) {
    throw new HttpError(400, "companyId does not match a company");
  }
  if (contactId !== null && !(await isOwnContact(userId, contactId))) {
    throw new HttpError(400, "contactId does not match a contact");
  }
  if (platformId !== null && !(await isOwnPlatform(userId, platformId))) {
    throw new HttpError(400, "platformId does not match a platform");
  }
}
