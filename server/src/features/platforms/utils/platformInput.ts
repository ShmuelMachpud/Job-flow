import { readOptionalUrl, readText, toInputFields } from "../../../shared/utils/inputFields.js";
import type { PlatformInput } from "../types/platforms.types.js";

const MAX_NAME_LENGTH = 100;

export function parsePlatformInput(body: unknown): PlatformInput {
  const fields = toInputFields(body);
  return {
    name: readText(fields, "name", MAX_NAME_LENGTH),
    url: readOptionalUrl(fields, "url"),
  };
}
