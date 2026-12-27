import { HttpError } from "../../../shared/errors/httpError.js";
import { isOwnCompany } from "../../companies/service/companies.service.js";
import { isOwnContact } from "../../contacts/service/contacts.service.js";
import type { JobInput } from "../types/jobs.types.js";

// The foreign keys alone would accept another user's company or contact.
export async function checkJobLinks(
  userId: number,
  { companyId, contactId }: Pick<JobInput, "companyId" | "contactId">,
): Promise<void> {
  if (companyId !== null && !(await isOwnCompany(userId, companyId))) {
    throw new HttpError(400, "companyId does not match a company");
  }
  if (contactId !== null && !(await isOwnContact(userId, contactId))) {
    throw new HttpError(400, "contactId does not match a contact");
  }
}
