import { withTransaction, type Queryable } from "../../../shared/db/db.js";
import { HttpError } from "../../../shared/errors/httpError.js";
import { isOwnCompany } from "../../companies/service/companies.service.js";
import { isOwnContact } from "../../contacts/service/contacts.service.js";
import { isOwnPlatform } from "../../platforms/service/platforms.service.js";
import {
  isOwnPublication,
  savePublicationSource,
} from "../../publications/service/publications.service.js";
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
    const jobId = await insertJob(client, userId, await linkPublication(client, userId, input));
    if (firstEvent) await insertJobEvent(userId, jobId, firstEvent, client);
    return jobId;
  });
  return getJob(userId, id);
}

export async function editJob(userId: number, id: number, input: JobInput): Promise<Job> {
  await checkLinks(userId, input);
  // Before the transaction, so that a missing job does not leave a publication behind.
  await getJob(userId, id);
  await withTransaction(async (client) => {
    await updateJob(client, userId, id, await linkPublication(client, userId, input));
  });
  return getJob(userId, id);
}

export async function removeJob(userId: number, id: number): Promise<void> {
  if (!(await deleteJob(userId, id))) throw new HttpError(404, "Job not found");
}

// Moves the publication's details from the job to its publication, which is added if there is none.
async function linkPublication(db: Queryable, userId: number, input: JobInput): Promise<JobInput> {
  const { platformId, url, publishedBy, publishedDate, postText } = input;
  if (input.publicationId === null && platformId === null) return input;

  const publicationId =
    input.publicationId ??
    (await savePublicationSource(
      userId,
      { platformId: platformId!, url, text: postText, publishedBy, publishedDate },
      db,
    ));
  return {
    ...input,
    publicationId,
    platformId: null,
    url: null,
    publishedBy: null,
    publishedDate: null,
    postText: null,
  };
}

// The foreign keys alone would accept another user's company, contact, publication or platform.
async function checkLinks(userId: number, input: JobInput): Promise<void> {
  const { companyId, contactId, publicationId, platformId } = input;
  if (companyId !== null && !(await isOwnCompany(userId, companyId))) {
    throw new HttpError(400, "companyId does not match a company");
  }
  if (contactId !== null && !(await isOwnContact(userId, contactId))) {
    throw new HttpError(400, "contactId does not match a contact");
  }
  if (publicationId !== null && !(await isOwnPublication(userId, publicationId))) {
    throw new HttpError(400, "publicationId does not match a publication");
  }
  if (platformId !== null && !(await isOwnPlatform(userId, platformId))) {
    throw new HttpError(400, "platformId does not match a platform");
  }
}
