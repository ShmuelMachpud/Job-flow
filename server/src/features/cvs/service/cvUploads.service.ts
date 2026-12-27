import { withTransaction } from "../../../shared/db/db.js";
import { HttpError } from "../../../shared/errors/httpError.js";
import { createSecretToken, hashSecretToken } from "../../../shared/utils/secretToken.js";
import { insertCv } from "../dal/cvs.dal.js";
import { cvUploadExists, insertCvUpload, takeCvUpload } from "../dal/cvUploads.dal.js";
import type { Cv, CvUploadInput } from "../types/cvs.types.js";
import { parseNewCvInput } from "../utils/cvInput.js";
import { listCvs, toNameTakenError } from "./cvs.service.js";

export const CV_UPLOAD_LIFETIME_MINUTES = 30;

// Returns a token that lets whoever has it add this one file to the user's CVs, and nothing else.
export async function allowCvUpload(
  userId: number,
  connectionId: number,
  input: CvUploadInput,
): Promise<string> {
  const existing = (await listCvs(userId)).find(
    (cv) => cv.name.toLowerCase() === input.name.toLowerCase(),
  );
  if (existing) {
    throw new HttpError(
      409,
      `A CV named ${existing.name} already exists (id ${existing.id}, uploaded ${existing.uploadedDate}). ` +
        "If it is the same file, use its id. A new version needs another name",
    );
  }

  const token = createSecretToken();
  const expiresAt = new Date(Date.now() + CV_UPLOAD_LIFETIME_MINUTES * 60 * 1000);
  await insertCvUpload(userId, connectionId, hashSecretToken(token), input, expiresAt);
  return token;
}

export function isCvUploadAllowed(token: string): Promise<boolean> {
  return cvUploadExists(hashSecretToken(token));
}

// A file that is refused does not use up the token, so the agent can fix it and try again.
export async function uploadCv(token: string, content: unknown): Promise<Cv> {
  try {
    return await withTransaction(async (db) => {
      const upload = await takeCvUpload(db, hashSecretToken(token));
      if (!upload) throw uploadNotAllowed();
      return insertCv(upload.userId, parseNewCvInput(upload, content), db);
    });
  } catch (err) {
    throw toNameTakenError(err);
  }
}

export function uploadNotAllowed(): HttpError {
  return new HttpError(401, "The upload has expired or was already used. Call add_cv again");
}
