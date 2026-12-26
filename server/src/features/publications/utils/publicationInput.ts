import {
  readBoolean,
  readId,
  readOptionalDate,
  readOptionalId,
  readOptionalText,
  readOptionalUrl,
  toInputFields,
} from "../../../shared/utils/inputFields.js";
import type { NewPublicationInput, PublicationInput } from "../types/publications.types.js";

export const MAX_PUBLISHED_BY_LENGTH = 200;
const MAX_ROLE_LENGTH = 200;
export const MAX_PUBLICATION_TEXT_LENGTH = 10_000;

export function parsePublicationInput(body: unknown): PublicationInput {
  const fields = toInputFields(body);
  const publishedByContactId = readOptionalId(fields, "publishedByContactId");
  const publishedBy = readOptionalText(fields, "publishedBy", MAX_PUBLISHED_BY_LENGTH);
  return {
    platformId: readId(fields, "platformId"),
    url: readOptionalUrl(fields, "url"),
    text: readOptionalText(fields, "text", MAX_PUBLICATION_TEXT_LENGTH),
    publishedByContactId,
    publishedBy: publishedByContactId === null ? publishedBy : null,
    publishedDate: readOptionalDate(fields, "publishedDate"),
    contactId: readOptionalId(fields, "contactId"),
    notRelevant: readBoolean(fields, "notRelevant"),
  };
}

export function parseNewPublicationInput(body: unknown): NewPublicationInput {
  return {
    ...parsePublicationInput(body),
    jobRole: readOptionalText(toInputFields(body), "jobRole", MAX_ROLE_LENGTH),
  };
}
