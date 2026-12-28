import { isForeignKeyViolation, isUniqueViolation } from "../../../shared/db/dbErrors.js";
import { HttpError } from "../../../shared/errors/httpError.js";
import {
  deletePlatform,
  findPlatform,
  findPlatforms,
  insertPlatform,
  updatePlatform,
} from "../dal/platforms.dal.js";
import type { Platform, PlatformInput } from "../types/platforms.types.js";

const DEFAULT_PLATFORMS: PlatformInput[] = [
  { name: "LinkedIn", url: "https://www.linkedin.com", type: "network" },
];

// For a new user. They can edit or delete these like any other platform.
export async function addDefaultPlatforms(userId: number): Promise<void> {
  for (const platform of DEFAULT_PLATFORMS) await insertPlatform(userId, platform);
}

export function listPlatforms(userId: number): Promise<Platform[]> {
  return findPlatforms(userId);
}

// Everything on a job board is published by the board itself. Null for a network, where someone publishes it.
export async function getDefaultPublisher(userId: number, id: number): Promise<string | null> {
  const platform = await findPlatform(userId, id);
  return platform?.type === "job_board" ? platform.name : null;
}

export async function isOwnPlatform(userId: number, id: number): Promise<boolean> {
  return (await findPlatform(userId, id)) !== null;
}

export async function addPlatform(userId: number, input: PlatformInput): Promise<Platform> {
  try {
    return await insertPlatform(userId, input);
  } catch (err) {
    throw toNameTakenError(err);
  }
}

export async function editPlatform(
  userId: number,
  id: number,
  input: PlatformInput,
): Promise<Platform> {
  let platform: Platform | null;
  try {
    platform = await updatePlatform(userId, id, input);
  } catch (err) {
    throw toNameTakenError(err);
  }
  if (!platform) throw platformNotFound();
  return platform;
}

export async function removePlatform(userId: number, id: number): Promise<void> {
  let deleted: boolean;
  try {
    deleted = await deletePlatform(userId, id);
  } catch (err) {
    throw isForeignKeyViolation(err) ? new HttpError(409, "The platform has publications") : err;
  }
  if (!deleted) throw platformNotFound();
}

// The same answer for a missing platform and for another user's platform.
function platformNotFound(): HttpError {
  return new HttpError(404, "Platform not found");
}

function toNameTakenError(err: unknown): unknown {
  return isUniqueViolation(err)
    ? new HttpError(409, "A platform with this name already exists")
    : err;
}
