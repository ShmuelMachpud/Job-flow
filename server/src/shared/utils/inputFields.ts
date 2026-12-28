import { HttpError } from "../errors/httpError.js";
import { cleanJobSpaceUrl } from "./jobSpace.js";

// Readers for the fields of a JSON request body. Each one throws a 400 when the value is not valid.
// An optional field that is missing, null or blank becomes null.

export type InputFields = Record<string, unknown>;

const MAX_URL_LENGTH = 2000;
const MAX_POSTGRES_INTEGER = 2_147_483_647;

export function toInputFields(body: unknown): InputFields {
  return (body ?? {}) as InputFields;
}

export function readOptionalText(
  fields: InputFields,
  field: string,
  maxLength: number,
): string | null {
  const value = fields[field];
  if (value === undefined || value === null) return null;
  if (typeof value !== "string") throw new HttpError(400, `${field} must be text`);

  const trimmed = value.trim();
  if (trimmed.length > maxLength) {
    throw new HttpError(400, `${field} must be at most ${maxLength} characters`);
  }
  return trimmed || null;
}

export function readText(fields: InputFields, field: string, maxLength: number): string {
  return required(readOptionalText(fields, field, maxLength), field);
}

export function readOptionalUrl(fields: InputFields, field: string): string | null {
  const url = readOptionalText(fields, field, MAX_URL_LENGTH);
  if (url === null) return null;

  // The client shows this as a link, so schemes such as javascript: must not get in.
  const protocol = URL.canParse(url) ? new URL(url).protocol : null;
  if (protocol !== "http:" && protocol !== "https:") {
    throw new HttpError(400, `${field} must be a valid http or https address`);
  }
  return cleanJobSpaceUrl(url);
}

export function readOptionalChoice<T extends string>(
  fields: InputFields,
  field: string,
  choices: readonly T[],
): T | null {
  const value = fields[field];
  if (value === undefined || value === null || value === "") return null;

  const choice = choices.find((item) => item === value);
  if (choice === undefined) {
    throw new HttpError(400, `${field} must be one of: ${choices.join(", ")}`);
  }
  return choice;
}

export function readChoice<T extends string>(
  fields: InputFields,
  field: string,
  choices: readonly T[],
): T {
  return required(readOptionalChoice(fields, field, choices), field);
}

// A calendar date with no time, as YYYY-MM-DD.
export function readOptionalDate(fields: InputFields, field: string): string | null {
  const value = readOptionalText(fields, field, 10);
  if (value === null) return null;

  // toISOString changes dates that do not exist, such as February 30.
  const date = /^(19|2\d)\d{2}-\d{2}-\d{2}$/.test(value) ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new HttpError(400, `${field} must be a valid date (YYYY-MM-DD)`);
  }
  return value;
}

export function readDate(fields: InputFields, field: string): string {
  return required(readOptionalDate(fields, field), field);
}

// A time of day, as HH:MM.
export function readOptionalTime(fields: InputFields, field: string): string | null {
  const value = readOptionalText(fields, field, 5);
  if (value !== null && !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    throw new HttpError(400, `${field} must be a valid time (HH:MM)`);
  }
  return value;
}

export function readOptionalId(fields: InputFields, field: string): number | null {
  const value = fields[field];
  if (value === undefined || value === null) return null;
  if (
    typeof value !== "number" ||
    !Number.isInteger(value) ||
    value < 1 ||
    value > MAX_POSTGRES_INTEGER
  ) {
    throw new HttpError(400, `${field} must be an id`);
  }
  return value;
}

export function readId(fields: InputFields, field: string): number {
  return required(readOptionalId(fields, field), field);
}

export function readPositiveInteger(fields: InputFields, field: string, max: number): number {
  const value = fields[field];
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > max) {
    throw new HttpError(400, `${field} must be a whole number from 1 to ${max}`);
  }
  return value;
}

// A missing value is false.
export function readBoolean(fields: InputFields, field: string): boolean {
  const value = fields[field] ?? false;
  if (typeof value !== "boolean") throw new HttpError(400, `${field} must be true or false`);
  return value;
}

function required<T>(value: T | null, field: string): T {
  if (value === null) throw new HttpError(400, `${field} is required`);
  return value;
}
