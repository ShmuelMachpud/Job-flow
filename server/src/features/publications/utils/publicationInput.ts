import {
  readBoolean,
  readId,
  readOptionalChoice,
  readOptionalDate,
  readOptionalId,
  readOptionalText,
  readOptionalUrl,
  toInputFields,
} from "../../../shared/utils/inputFields.js";
import { PUBLICATION_TYPES, type PublicationInput } from "../types/publications.types.js";

export const MAX_PUBLISHED_BY_LENGTH = 200;
export const MAX_PUBLICATION_TEXT_LENGTH = 10_000;

export function parsePublicationInput(body: unknown): PublicationInput {
  const fields = toInputFields(body);
  const publishedByContactId = readOptionalId(fields, "publishedByContactId");
  const publishedBy = readOptionalText(fields, "publishedBy", MAX_PUBLISHED_BY_LENGTH);
  return {
    type: readOptionalChoice(fields, "type", PUBLICATION_TYPES) ?? "job",
    platformId: readId(fields, "platformId"),
    url: readOptionalUrl(fields, "url"),
    text: readOptionalText(fields, "text", MAX_PUBLICATION_TEXT_LENGTH),
    publishedByContactId,
    publishedBy: publishedByContactId === null ? publishedBy : null,
    publishedDate: readOptionalDate(fields, "publishedDate"),
    contactId: readOptionalId(fields, "contactId"),
    notRelevant: readBoolean(fields, "notRelevant"),
    closed: readBoolean(fields, "closed"),
  };
}
