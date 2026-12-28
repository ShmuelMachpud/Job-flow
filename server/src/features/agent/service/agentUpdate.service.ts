import { withTransaction } from "../../../shared/db/db.js";
import { HttpError } from "../../../shared/errors/httpError.js";
import { editCompany, listCompanies } from "../../companies/service/companies.service.js";
import { parseCompanyInput } from "../../companies/utils/companyInput.js";
import { editContact, getContact } from "../../contacts/service/contacts.service.js";
import { parseContactInput } from "../../contacts/utils/contactInput.js";
import { editJob, getJob } from "../../jobs/service/jobs.service.js";
import { parseJobInput } from "../../jobs/utils/jobInput.js";
import {
  editPublication,
  getPublication,
} from "../../publications/service/publications.service.js";
import { parsePublicationInput } from "../../publications/utils/publicationInput.js";
import { resolveJobCompanies } from "../helpers/jobInput.js";
import { createRecordResolver, type RecordResolver } from "../helpers/recordResolver.js";
import type {
  AgentCompanyChanges,
  AgentContactChanges,
  AgentContactRef,
  AgentJobChanges,
  AgentPublicationChanges,
} from "../types/agent.types.js";
import { getLink } from "../utils/recordLinks.js";

// The services replace every field of a record, so each update starts from what the record has now. A field
// that the agent leaves out keeps its value, and null clears it.

export async function updateJob(userId: number, { id, contact, ...changes }: AgentJobChanges) {
  const current = await getJob(userId, id);
  // Before anything is added, so that a value that is not valid does not leave a new company behind.
  parseJobInput({ ...current, ...changes });

  const links = await resolve(userId, async (resolver) => ({
    ...(await resolveJobCompanies(resolver, { id, ...changes })),
    ...(contact !== undefined && { contactId: await getContactId(resolver, contact) }),
  }));
  const job = await editJob(userId, id, parseJobInput({ ...current, ...changes, ...links }));
  return { link: getLink("jobs", id), job };
}

export async function updatePublication(
  userId: number,
  { id, platformName, publisherName, publisher, contact, ...changes }: AgentPublicationChanges,
) {
  const current = await getPublication(userId, id);
  parsePublicationInput({ ...current, ...changes });

  const links = await resolve(userId, async (resolver) => ({
    ...(platformName !== undefined && { platformId: (await resolver.getPlatform(platformName)).id }),
    ...(publisherName !== undefined && { publishedBy: publisherName, publishedByContactId: null }),
    ...(publisher !== undefined && {
      publishedByContactId: await getContactId(resolver, publisher),
      // The name in the answer is the old contact's, and must not stay as the name of a page.
      publishedBy: publisherName ?? null,
    }),
    ...(contact !== undefined && { contactId: await getContactId(resolver, contact) }),
  }));
  const input = parsePublicationInput({ ...current, ...changes, ...links });
  return {
    link: getLink("publications", id),
    publication: await editPublication(userId, id, input),
  };
}

export async function updateContact(
  userId: number,
  { id, companyName, companyType, ...changes }: AgentContactChanges,
) {
  const current = await getContact(userId, id);
  parseContactInput({ ...current, ...changes });

  const links = await resolve(userId, async (resolver) => {
    if (companyName === undefined) return {};
    if (!companyName?.trim()) return { companyId: null };
    return { companyId: (await resolver.getCompany(companyName, companyType ?? "employer")).id };
  });
  const input = parseContactInput({ ...current, ...changes, ...links });
  return { link: getLink("contacts", id), contact: await editContact(userId, id, input) };
}

export async function updateCompany(userId: number, { id, ...changes }: AgentCompanyChanges) {
  const current = (await listCompanies(userId)).find((company) => company.id === id);
  if (!current) throw new HttpError(404, "Company not found");
  const input = parseCompanyInput({ ...current, ...changes });
  return { link: getLink("companies", id), company: await editCompany(userId, id, input) };
}

function resolve<T>(userId: number, run: (resolver: RecordResolver) => Promise<T>): Promise<T> {
  return withTransaction(async (db) => run(await createRecordResolver(userId, db)));
}

function getContactId(
  resolver: RecordResolver,
  contact: AgentContactRef | null,
): Promise<number> | null {
  return contact && resolver.getContactId(contact);
}
