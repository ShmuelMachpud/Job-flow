import { withTransaction, type Queryable } from "../../../shared/db/db.js";
import { HttpError } from "../../../shared/errors/httpError.js";
import { getContact } from "../../contacts/service/contacts.service.js";
import { findJobs, insertJob } from "../../jobs/dal/jobs.dal.js";
import { getJob } from "../../jobs/service/jobs.service.js";
import type { Job } from "../../jobs/types/jobs.types.js";
import { parseFirstEvent, parseJobInput } from "../../jobs/utils/jobInput.js";
import { findPublications, insertPublication } from "../../publications/dal/publications.dal.js";
import { getPublication } from "../../publications/service/publications.service.js";
import type { PublicationInput } from "../../publications/types/publications.types.js";
import { parsePublicationInput } from "../../publications/utils/publicationInput.js";
import { checkEventCv } from "../../timeline/helpers/checkEventCv.js";
import { recordJobEvent } from "../../timeline/service/timeline.service.js";
import { resolveJobCompanies } from "../helpers/jobInput.js";
import { createRecordResolver, type RecordResolver } from "../helpers/recordResolver.js";
import type {
  AgentAddJob,
  AgentNewContact,
  AgentNewJob,
  AgentNewPublication,
} from "../types/agent.types.js";
import { getJobLinks } from "../utils/jobLinks.js";
import { getLink } from "../utils/recordLinks.js";
import { getContactReminder, getRequirementsReminder, toNote } from "../utils/reminders.js";
import { isSameText } from "../utils/sameText.js";
import { getBoardApplyUrl, isJobPageUrl } from "../../../shared/utils/jobBoards.js";
import { getToday } from "../../../shared/utils/today.js";

// Everything that one call adds is saved together, or not at all.

export async function savePublication(userId: number, input: AgentNewPublication) {
  const { platformName, platformType, publisherName, publisher, contact, jobs = [], ...fields } = input;
  if (input.type === "job" && jobs.length === 0) {
    throw new HttpError(400, "A publication of type job needs its jobs");
  }
  if (input.type !== "job" && jobs.length > 0) {
    throw new HttpError(400, "A publication with jobs must have type job");
  }
  if (input.type === "contact" && !publisher && !contact) {
    throw new HttpError(400, "A publication of type contact needs a publisher or a contact");
  }

  const { id, added } = await withTransaction(async (db) => {
    const resolver = await createRecordResolver(userId, db);
    // First, so that a company that recruits is not added as a workplace because of a contact who works there.
    const jobCompanies = [];
    for (const job of jobs) jobCompanies.push(await resolveJobCompanies(resolver, job));

    const publisherId = publisher ? await resolver.getContactId(publisher) : null;
    // As in the client, the publisher is the one to contact when the post names nobody else. Someone who shares
    // jobs of a job board only sends people to it.
    const sharesBoardJobs =
      jobs.length > 0 &&
      jobs.every((job) => job.submitMethod === "website" && isJobPageUrl(job.submitTo?.trim() ?? null));
    const contactId = contact
      ? await resolver.getContactId(contact)
      : sharesBoardJobs
        ? null
        : publisherId;
    const platform = await resolver.getPlatform(platformName, platformType);
    // A job board publishes its jobs by itself, and they are applied for on a site: the company's or the board's own.
    const fromJobBoard = input.type === "job" && platform.type === "job_board";
    const publication = parsePublicationInput({
      ...fields,
      platformId: platform.id,
      publishedBy: publisherName?.trim() ? publisherName : fromJobBoard ? platform.name : null,
      publishedByContactId: publisherId,
      contactId,
    });
    await checkNewPublication(userId, publication);

    const publicationId = await insertPublication(userId, publication, db);
    const existingJobs = await findJobs(userId);
    for (const [index, job] of jobs.entries()) {
      const links = { ...jobCompanies[index], publicationId, contactId, url: publication.url };
      const onWebsite = fromJobBoard && (!job.submitMethod || job.submitMethod === "website");
      const newJob = onWebsite
        ? {
            ...job,
            submitMethod: "website" as const,
            submitTo: job.submitTo?.trim() ? job.submitTo : getBoardApplyUrl(publication.url),
          }
        : job;
      await insertNewJob(db, userId, resolver, existingJobs, newJob, links);
    }
    return { id: publicationId, added: resolver.added };
  });

  const publication = await getPublication(userId, id);
  const [savedJobs, savedContacts] = await Promise.all([
    Promise.all(publication.jobs.map((job) => getJob(userId, job.id))),
    Promise.all(publication.contacts.map((contact) => getContact(userId, contact.id))),
  ]);
  return {
    link: getLink("publications", id),
    publication,
    alsoAdded: added,
    ...toNote(getRequirementsReminder(savedJobs), getContactReminder(savedContacts)),
  };
}

export async function addJob(userId: number, { publicationId, ...job }: AgentAddJob) {
  const publication =
    publicationId === undefined ? null : await getPublication(userId, publicationId);

  const onJobBoard = job.submitMethod === "website" && isJobPageUrl(job.submitTo?.trim() ?? null);
  const defaultContactId = onJobBoard ? null : (publication?.publishedByContactId ?? null);

  const { id, added } = await withTransaction(async (db) => {
    const resolver = await createRecordResolver(userId, db);
    const links = {
      ...(await resolveJobCompanies(resolver, job)),
      publicationId: publication?.id ?? null,
      contactId: publication?.contactId ?? defaultContactId,
      // Other jobs of the same publication have its link too, so it says nothing about this one.
      url: null,
    };
    const jobId = await insertNewJob(db, userId, resolver, await findJobs(userId), job, links);
    return { id: jobId, added: resolver.added };
  });
  const saved = await getJob(userId, id);
  const contacts = saved.contactId === null ? [] : [await getContact(userId, saved.contactId)];
  return {
    link: getLink("jobs", id),
    job: saved,
    alsoAdded: added,
    ...toNote(getRequirementsReminder([saved]), getContactReminder(contacts)),
  };
}

export async function addContact(userId: number, contact: AgentNewContact) {
  const { id, added } = await withTransaction(async (db) => {
    const resolver = await createRecordResolver(userId, db);
    return { id: await resolver.getContactId(contact), added: resolver.added };
  });
  const saved = await getContact(userId, id);
  return {
    link: getLink("contacts", id),
    contact: saved,
    alsoAdded: added.filter((record) => record.kind !== "contact"),
    ...toNote(getContactReminder([saved])),
  };
}

type JobLinks = Awaited<ReturnType<typeof resolveJobCompanies>> & {
  publicationId: number | null;
  // For a job that does not name its own contact.
  contactId: number | null;
  // The link of its publication.
  url: string | null;
};

async function insertNewJob(
  db: Queryable,
  userId: number,
  resolver: RecordResolver,
  existingJobs: Job[],
  job: AgentNewJob,
  { url, ...links }: JobLinks,
): Promise<number> {
  const contactId = job.contact ? await resolver.getContactId(job.contact) : links.contactId;
  const input = parseJobInput({ ...job, ...links, contactId });
  if (!job.isNew) checkNewJob(existingJobs, job, getJobLinks({ url, submitTo: input.submitTo }), links.publicationId);

  const jobId = await insertJob(db, userId, input);
  const firstEvent = parseFirstEvent({
    firstEvent: job.firstEvent && { date: getToday(), ...job.firstEvent },
  });
  if (firstEvent) {
    await checkEventCv(userId, firstEvent);
    await recordJobEvent(userId, jobId, firstEvent, db);
  }
  return jobId;
}

// The same job is often published more than once, and the agent may have missed it when it searched.
function checkNewJob(
  existingJobs: Job[],
  job: AgentNewJob,
  links: string[],
  publicationId: number | null,
): void {
  const boardLinks = links.filter(isJobPageUrl);
  const workplace = job.workplaceName?.trim() ? job.workplaceName : job.workplaceDescription;
  const existing = existingJobs.find(
    (other) =>
      // A job of a job board that was also shared elsewhere, such as in a LinkedIn post. Jobs of one publication
      // may share a link.
      ((publicationId === null || other.publicationId !== publicationId) &&
        getJobLinks(other).some((link) => boardLinks.includes(link))) ||
      (isSameText(other.role, job.role) &&
        isSameText(other.companyName, workplace) &&
        isSameText(other.viaCompanyName, job.recruiterCompanyName)),
  );
  if (!existing) return;
  throw new HttpError(
    409,
    `Nothing was saved. The job ${existing.role} already exists (id ${existing.id}, ` +
      `${getLink("jobs", existing.id)}). If it is the same job, use update_job. If it is a different one, send isNew: true`,
  );
}

async function checkNewPublication(
  userId: number,
  { platformId, url, text }: PublicationInput,
): Promise<void> {
  const existing = (await findPublications(userId)).find(
    (other) =>
      other.platformId === platformId &&
      ((url !== null && other.url === url) || (text !== null && isSameText(other.text, text))),
  );
  if (!existing) return;
  throw new HttpError(
    409,
    `Nothing was saved. This publication already exists (id ${existing.id}, ` +
      `${getLink("publications", existing.id)}). Use update_publication, add_job or update_job to complete it`,
  );
}
