import { isForeignKeyViolation, isUniqueViolation } from "../../../shared/db/dbErrors.js";
import { HttpError } from "../../../shared/errors/httpError.js";
import {
  cvExists,
  deleteCv,
  findCvFile,
  findCvs,
  insertCv,
  markCvRemoved,
  updateCvName,
} from "../dal/cvs.dal.js";
import type { Cv, CvFile, NewCvInput } from "../types/cvs.types.js";

export function listCvs(userId: number): Promise<Cv[]> {
  return findCvs(userId);
}

export function isOwnCv(userId: number, id: number): Promise<boolean> {
  return cvExists(userId, id);
}

export async function getFile(userId: number, id: number): Promise<CvFile> {
  const file = await findCvFile(userId, id);
  if (!file) throw cvNotFound();
  return file;
}

export async function addCv(userId: number, input: NewCvInput): Promise<Cv> {
  try {
    return await insertCv(userId, input);
  } catch (err) {
    throw toNameTakenError(err);
  }
}

export async function renameCv(userId: number, id: number, name: string): Promise<Cv> {
  let cv: Cv | null;
  try {
    cv = await updateCvName(userId, id, name);
  } catch (err) {
    throw toNameTakenError(err);
  }
  if (!cv) throw cvNotFound();
  return cv;
}

// A CV that was already sent only leaves the list, so that the timeline can still open what was sent.
export async function removeCv(userId: number, id: number): Promise<void> {
  let removed: boolean;
  try {
    removed = await deleteCv(userId, id);
  } catch (err) {
    if (!isForeignKeyViolation(err)) throw err;
    removed = await markCvRemoved(userId, id);
  }
  if (!removed) throw cvNotFound();
}

// The same answer for a missing CV and for another user's CV.
function cvNotFound(): HttpError {
  return new HttpError(404, "CV not found");
}

export function toNameTakenError(err: unknown): unknown {
  return isUniqueViolation(err) ? new HttpError(409, "A CV with this name already exists") : err;
}
