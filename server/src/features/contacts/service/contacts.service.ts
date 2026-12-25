import { HttpError } from "../../../shared/errors/httpError.js";
import { isOwnCompany } from "../../companies/service/companies.service.js";
import {
  deleteContact,
  findContact,
  findContacts,
  insertContact,
  updateContact,
} from "../dal/contacts.dal.js";
import type { Contact, ContactInput } from "../types/contacts.types.js";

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

export async function editContact(
  userId: number,
  id: number,
  input: ContactInput,
): Promise<Contact> {
  await checkCompany(userId, input.companyId);
  await updateContact(userId, id, input);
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
