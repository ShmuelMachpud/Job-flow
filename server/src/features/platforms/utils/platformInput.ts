import { HttpError } from "../../../shared/errors/httpError.js";
import type { PlatformInput } from "../types/platforms.types.js";

const MAX_NAME_LENGTH = 100;
const MAX_URL_LENGTH = 2000;

export function parsePlatformInput(body: unknown): PlatformInput {
  const { name, url } = (body ?? {}) as Record<string, unknown>;

  if (typeof name !== "string" || name.trim() === "") {
    throw new HttpError(400, "name is required");
  }
  const trimmedName = name.trim();
  if (trimmedName.length > MAX_NAME_LENGTH) {
    throw new HttpError(400, `name must be at most ${MAX_NAME_LENGTH} characters`);
  }

  return { name: trimmedName, url: parseUrl(url) };
}

function parseUrl(url: unknown): string | null {
  if (url === undefined || url === null) return null;
  if (typeof url !== "string") throw invalidUrl();

  const trimmed = url.trim();
  if (trimmed === "") return null;
  if (trimmed.length > MAX_URL_LENGTH || !URL.canParse(trimmed)) throw invalidUrl();

  // The client shows this as a link, so schemes such as javascript: must not get in.
  const { protocol } = new URL(trimmed);
  if (protocol !== "http:" && protocol !== "https:") throw invalidUrl();
  return trimmed;
}

function invalidUrl(): HttpError {
  return new HttpError(400, "url must be a valid http or https address");
}
