import { HttpError } from "../errors/httpError.js";

const MAX_POSTGRES_INTEGER = 2_147_483_647;

// Reads an id from the URL. A value that cannot be an id does not match any row, so it is a 404.
export function parseId(value: unknown): number {
  const id = typeof value === "string" && /^\d+$/.test(value) ? Number(value) : 0;
  if (id < 1 || id > MAX_POSTGRES_INTEGER) throw new HttpError(404, "Not found");
  return id;
}
