import { listCompanies } from "../../companies/service/companies.service.js";
import { getContact, listContacts } from "../../contacts/service/contacts.service.js";
import { listCvs } from "../../cvs/service/cvs.service.js";
import { getJob, listJobs } from "../../jobs/service/jobs.service.js";
import type { Job } from "../../jobs/types/jobs.types.js";
import { listPlatforms } from "../../platforms/service/platforms.service.js";
import {
  getPublication,
  listPublications,
} from "../../publications/service/publications.service.js";
import type { Publication } from "../../publications/types/publications.types.js";
import { listTasks } from "../../tasks/service/tasks.service.js";
import { listContactEvents, listJobEvents } from "../../timeline/service/timeline.service.js";
import { CLOSED_JOB_STAGES } from "../../timeline/types/timeline.types.js";
import type { AgentRecordRef } from "../types/agent.types.js";
import { getJobLinks } from "../utils/jobLinks.js";
import { getLink } from "../utils/recordLinks.js";
import { getContactReminder, isWithoutProfile, toNote } from "../utils/reminders.js";
import { cleanJobUrl } from "../../../shared/utils/jobBoards.js";
import { getToday } from "../../../shared/utils/today.js";

const MAX_RESULTS = 20;
const MAX_TEXT_PREVIEW = 200;

export async function getOverview(userId: number) {
  const [platforms, cvs, jobs, tasks, contacts] = await Promise.all([
    listPlatforms(userId),
    listCvs(userId),
    listJobs(userId),
    listTasks(userId),
    listContacts(userId),
  ]);
  return {
    today: getToday(),
    platforms: platforms.map(({ name }) => name),
    cvs: cvs.map(({ id, name, uploadedDate }) => ({ id, name, uploadedDate })),
    openJobs: jobs
      .filter((job) => !CLOSED_JOB_STAGES.some((stage) => stage === job.stage))
      .map(summarizeJob),
    openTasks: tasks.filter((task) => task.doneDate === null),
    contactsWithoutProfileLink: contacts
      .filter(isWithoutProfile)
      .map(({ id, name, email, phone }) => ({ id, name, email, phone })),
  };
}

export async function searchRecords(userId: number, terms: string[]) {
  const [jobs, publications, contacts, companies] = await Promise.all([
    listJobs(userId),
    listPublications(userId),
    listContacts(userId),
    listCompanies(userId),
  ]);
  const wanted = terms
    .map((term) => cleanJobUrl(term.trim()).toLowerCase())
    .filter((term) => term.length > 1);
  const matches = (...values: (string | null)[]) => {
    const content = values.join("\n").toLowerCase();
    return wanted.some((term) => content.includes(term));
  };

  return {
    jobs: jobs
      .filter((job) =>
        matches(job.role, job.companyName, job.viaCompanyName, job.contactName, ...getJobLinks(job)),
      )
      .slice(0, MAX_RESULTS)
      .map(summarizeJob),
    publications: publications
      .filter((publication) =>
        matches(
          publication.publishedBy,
          publication.url && cleanJobUrl(publication.url),
          publication.text,
          ...publication.contacts.map((contact) => contact.name),
        ),
      )
      .slice(0, MAX_RESULTS)
      .map(summarizePublication),
    contacts: contacts
      .filter((contact) =>
        matches(
          contact.name,
          contact.companyName,
          contact.email,
          contact.phone,
          contact.linkedinUrl,
        ),
      )
      .slice(0, MAX_RESULTS),
    companies: companies.filter((company) => matches(company.name)).slice(0, MAX_RESULTS),
    note: `Up to ${MAX_RESULTS} of each kind`,
  };
}

export async function getRecord(userId: number, { kind, id }: AgentRecordRef) {
  switch (kind) {
    case "job": {
      const [job, timeline, tasks] = await Promise.all([
        getJob(userId, id),
        listJobEvents(userId, id),
        listTasks(userId),
      ]);
      const ownTasks = tasks.filter((task) => task.jobId === id);
      return { link: getLink("jobs", id), job, timeline, tasks: ownTasks };
    }
    case "contact": {
      const [contact, timeline, tasks] = await Promise.all([
        getContact(userId, id),
        listContactEvents(userId, id),
        listTasks(userId),
      ]);
      const ownTasks = tasks.filter((task) => task.contactId === id || task.jobContactId === id);
      return {
        link: getLink("contacts", id),
        contact,
        timeline,
        tasks: ownTasks,
        ...toNote(getContactReminder([contact])),
      };
    }
    case "publication":
      return {
        link: getLink("publications", id),
        publication: await getPublication(userId, id),
      };
  }
}

function summarizeJob({
  id,
  role,
  companyName,
  viaCompanyName,
  contactName,
  publicationId,
  fit,
  stage,
  stageDate,
  nextTaskDate,
}: Job) {
  return {
    id,
    role,
    companyName,
    viaCompanyName,
    contactName,
    publicationId,
    fit,
    stage,
    stageDate,
    nextTaskDate,
  };
}

function summarizePublication({ text, ...publication }: Publication) {
  return { ...publication, textStart: text?.slice(0, MAX_TEXT_PREVIEW) ?? null };
}
