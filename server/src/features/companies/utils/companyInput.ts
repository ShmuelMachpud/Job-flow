import {
  readChoice,
  readOptionalDate,
  readOptionalUrl,
  readText,
  toInputFields,
} from "../../../shared/utils/inputFields.js";
import { COMPANY_TYPES, type CompanyInput } from "../types/companies.types.js";

const MAX_NAME_LENGTH = 100;

export function parseCompanyInput(body: unknown): CompanyInput {
  const fields = toInputFields(body);
  return {
    name: readText(fields, "name", MAX_NAME_LENGTH),
    type: readChoice(fields, "type", COMPANY_TYPES),
    careersUrl: readOptionalUrl(fields, "careersUrl"),
    lastCheckedDate: readOptionalDate(fields, "lastCheckedDate"),
  };
}
