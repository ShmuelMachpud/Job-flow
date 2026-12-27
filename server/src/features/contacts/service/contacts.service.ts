import { withTransaction } from "../../../shared/db/db.js";
import { HttpError } from "../../../shared/errors/httpError.js";
import { getToday } from "../../../shared/utils/today.js";
import { isOwnCompany } from "../../companies/service/companies.service.js";
import { insertContactEvent } from "../../timeline/dal/timeline.dal.js";
import {
  deleteContact,
  findContact,
  findContacts,
  insertContact,
  updateContact,
} from "../dal/contacts.dal.js";
import type { Contact, ContactInput } from "../types/contacts.types.js";
import { getConnectionStep } from "../utils/connectionStep.js";

export function listContacts(userId: number): Promise<Contact[]> {
  return findContacts(userId);
}

export async function getContact(userId: number, id: number): Promise<Contact> {
  const contact = await findContact(userId, id);
  // The same answer for a missing contact and for another user's contact.
  if (!contact) throw new HttpError(404, "Contact not found");
  return contact;
}

export async function isOwnContact(userId: number, id: number): Promise<boolean> {
  return (await findContact(userId, id)) !== null;
}

export async function addContact(userId: number, input: ContactInput): Promise<Contact> {
  await checkCompany(userId, input.companyId);
  return getContact(userId, await insertContact(userId, input));
}

// A request that was sent or accepted is also recorded in the contact's history, as today's.
export async function editContact(
  userId: number,
  id: number,
  input: ContactInput,
): Promise<Contact> {
  await checkCompany(userId, input.companyId);
  const current = await getContact(userId, id);
  const step = getConnectionStep(current.linkedinStatus, input.linkedinStatus);
  await withTransaction(async (db) => {
    await updateContact(userId, id, input, db);
    if (!step) return;
    const event = { type: step, date: getToday(), note: null, submitMethod: null, submitTo: null, cvId: null };
    await insertContactEvent(userId, id, event, db);
  });
  return getContact(userId, id);
}

export async function removeContact(userId: number, id: number): Promise<void> {
  if (!(await deleteContact(userId, id))) throw new HttpError(404, "Contact not found");
}

// The foreign key alone would accept another user's company.
async function checkCompany(userId: number, companyId: number | null): Promise<void> {
  if (companyId !== null && !(await isOwnCompany(userId, companyId))) {
    throw new HttpError(400, "companyId does not match a company");
  }
}
