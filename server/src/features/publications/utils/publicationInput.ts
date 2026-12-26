import {
  readBoolean,
  readId,
  readOptionalDate,
  readOptionalId,
  readOptionalText,
  readOptionalUrl,
  toInputFields,
} from "../../../shared/utils/inputFields.js";
import type { PublicationInput } from "../types/publications.types.js";

export const MAX_PUBLISHED_BY_LENGTH = 200;
export const MAX_PUBLICATION_TEXT_LENGTH = 10_000;

export function parsePublicationInput(body: unknown): PublicationInput {
  const fields = toInputFields(body);
  return {
    platformId: readId(fields, "platformId"),
    url: readOptionalUrl(fields, "url"),
    text: readOptionalText(fields, "text", MAX_PUBLICATION_TEXT_LENGTH),
    publishedBy: readOptionalText(fields, "publishedBy", MAX_PUBLISHED_BY_LENGTH),
    publishedDate: readOptionalDate(fields, "publishedDate"),
    contactId: readOptionalId(fields, "contactId"),
    notRelevant: readBoolean(fields, "notRelevant"),
  };
}
