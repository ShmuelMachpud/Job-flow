import { withTransaction, type Queryable } from "../../../shared/db/db.js";
import { isForeignKeyViolation } from "../../../shared/db/dbErrors.js";
import { HttpError } from "../../../shared/errors/httpError.js";
import { isOwnContact } from "../../contacts/service/contacts.service.js";
import { findJobs, insertJob } from "../../jobs/dal/jobs.dal.js";
import { checkJobLinks } from "../../jobs/helpers/checkJobLinks.js";
import type { Job } from "../../jobs/types/jobs.types.js";
import { toPublishedJob } from "../../jobs/utils/publishedJob.js";
import { getDefaultPublisher, isOwnPlatform } from "../../platforms/service/platforms.service.js";
import { checkEventCv } from "../../timeline/helpers/checkEventCv.js";
import { recordJobEvent } from "../../timeline/service/timeline.service.js";
import {
  completeMatchingPublication,
  deletePublication,
  findPublication,
  findPublicationContacts,
  findPublications,
  insertPublication,
  updatePublication,
} from "../dal/publications.dal.js";
import type {
  NewPublicationInput,
  Publication,
  PublicationContact,
  PublicationInput,
  PublicationRow,
  PublicationSource,
} from "../types/publications.types.js";
import { getPublicationStatus } from "../utils/publicationStatus.js";

export async function listPublications(userId: number): Promise<Publication[]> {
  return addLinks(userId, await findPublications(userId));
}

export async function getPublication(userId: number, id: number): Promise<Publication> {
  const row = await findPublication(userId, id);
  // The same answer for a missing publication and for another user's publication.
  if (!row) throw publicationNotFound();
  const [publication] = await addLinks(userId, [row]);
  return publication!;
}

export async function isOwnPublication(userId: number, id: number): Promise<boolean> {
  return (await findPublication(userId, id)) !== null;
}

export async function addPublication(
  userId: number,
  { job, ...input }: NewPublicationInput,
): Promise<Publication> {
  await checkLinks(userId, input);
  if (job) await checkJobLinks(userId, job.input);
  if (job?.firstEvent) await checkEventCv(userId, job.firstEvent);
  const id = await withTransaction(async (client) => {
    const publicationId = await insertPublication(userId, input, client);
    if (job) {
      const jobId = await insertJob(client, userId, toPublishedJob(job.input, publicationId));
      if (job.firstEvent) await recordJobEvent(userId, jobId, job.firstEvent, client);
    }
    return publicationId;
  });
  return getPublication(userId, id);
}

// For a job that comes with the details of its publication. Jobs with the same link or text share one.
// Returns the publication's id.
export async function savePublicationSource(
  userId: number,
  source: PublicationSource,
  db: Queryable,
): Promise<number> {
  return (
    (await completeMatchingPublication(userId, source, db)) ??
    (await insertPublication(
      userId,
      {
        ...source,
        publishedBy: source.publishedBy ?? (await getDefaultPublisher(userId, source.platformId)),
        type: "job",
        publishedByContactId: null,
        contactId: null,
        notRelevant: false,
        closed: false,
      },
      db,
    ))
  );
}

export async function editPublication(
  userId: number,
  id: number,
  input: PublicationInput,
): Promise<Publication> {
  await checkLinks(userId, input);
  await updatePublication(userId, id, input);
  return getPublication(userId, id);
}

export async function removePublication(userId: number, id: number): Promise<void> {
  let deleted: boolean;
  try {
    deleted = await deletePublication(userId, id);
  } catch (err) {
    throw isForeignKeyViolation(err) ? new HttpError(409, "The publication has jobs") : err;
  }
  if (!deleted) throw publicationNotFound();
}

async function addLinks(userId: number, rows: PublicationRow[]): Promise<Publication[]> {
  const [jobs, contacts] = await Promise.all([findJobs(userId), findPublicationContacts(userId)]);
  const jobsByPublication = Map.groupBy(jobs, (job) => job.publicationId);
  const contactsById = new Map(contacts.map((contact) => [contact.id, contact]));
  return rows.map((row) => toPublication(row, jobsByPublication.get(row.id) ?? [], contactsById));
}

function toPublication(
  row: PublicationRow,
  allJobs: Job[],
  contactsById: Map<number, PublicationContact>,
): Publication {
  const jobs = allJobs.map(({ id, role, companyName, stage, submitMethod, submitTo }) => ({
    id,
    role,
    companyName,
    stage,
    applyUrl: submitMethod === "website" ? submitTo : null,
  }));
  const contactIds = new Set([
    row.publishedByContactId,
    row.contactId,
    ...allJobs.map((job) => job.contactId),
  ]);
  const contacts = [...contactIds]
    .map((id) => (id === null ? undefined : contactsById.get(id)))
    .filter((contact) => contact !== undefined);
  return {
    ...row,
    type: jobs.length > 0 ? "job" : row.type,
    status: getPublicationStatus(row, jobs, contacts),
    jobs,
    contacts,
  };
}

// The foreign keys alone would accept another user's platform or contact.
async function checkLinks(
  userId: number,
  { platformId, publishedByContactId, contactId }: PublicationInput,
): Promise<void> {
  if (!(await isOwnPlatform(userId, platformId))) {
    throw new HttpError(400, "platformId does not match a platform");
  }
  if (publishedByContactId !== null && !(await isOwnContact(userId, publishedByContactId))) {
    throw new HttpError(400, "publishedByContactId does not match a contact");
  }
  if (contactId !== null && !(await isOwnContact(userId, contactId))) {
    throw new HttpError(400, "contactId does not match a contact");
  }
}

function publicationNotFound(): HttpError {
  return new HttpError(404, "Publication not found");
}
