import { HttpError } from "../../../shared/errors/httpError.js";
import {
  readOptionalChoice,
  readOptionalDate,
  readOptionalId,
  readOptionalText,
  readOptionalUrl,
  readText,
  toInputFields,
  type InputFields,
} from "../../../shared/utils/inputFields.js";
import { CONTACT_TYPES, LINKEDIN_STATUSES, type ContactInput } from "../types/contacts.types.js";

const MAX_TEXT_LENGTH = 100;
const MAX_PHONE_LENGTH = 50;
const MAX_EMAIL_LENGTH = 254;

export function parseContactInput(body: unknown): ContactInput {
  const fields = toInputFields(body);
  return {
    name: readText(fields, "name", MAX_TEXT_LENGTH),
    companyId: readOptionalId(fields, "companyId"),
    jobTitle: readOptionalText(fields, "jobTitle", MAX_TEXT_LENGTH),
    type: readOptionalChoice(fields, "type", CONTACT_TYPES),
    phone: readOptionalText(fields, "phone", MAX_PHONE_LENGTH),
    email: readOptionalEmail(fields),
    linkedinUrl: readOptionalUrl(fields, "linkedinUrl"),
    linkedinStatus:
      readOptionalChoice(fields, "linkedinStatus", LINKEDIN_STATUSES) ?? "not_connected",
    followUpDate: readOptionalDate(fields, "followUpDate"),
  };
}

function readOptionalEmail(fields: InputFields): string | null {
  const email = readOptionalText(fields, "email", MAX_EMAIL_LENGTH);
  if (email !== null && !/^[^\s@]+@[^\s@]+$/.test(email)) {
    throw new HttpError(400, "email must be a valid email address");
  }
  return email;
}
