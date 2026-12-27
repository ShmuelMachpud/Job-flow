import { pool, type Queryable } from "../../../shared/db/db.js";
import type { CvUpload, CvUploadInput } from "../types/cvs.types.js";

export async function insertCvUpload(
  userId: number,
  connectionId: number,
  tokenHash: string,
  { name, fileName }: CvUploadInput,
  expiresAt: Date,
): Promise<void> {
  await pool.query("DELETE FROM cv_uploads WHERE expires_at <= now()");
  await pool.query(
    `INSERT INTO cv_uploads (token_hash, user_id, connection_id, name, file_name, expires_at)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [tokenHash, userId, connectionId, name, fileName, expiresAt],
  );
}

export async function cvUploadExists(tokenHash: string): Promise<boolean> {
  const { rowCount } = await pool.query(
    "SELECT 1 FROM cv_uploads WHERE token_hash = $1 AND expires_at > now()",
    [tokenHash],
  );
  return rowCount === 1;
}

// Deletes the upload, so that it works only once.
export async function takeCvUpload(db: Queryable, tokenHash: string): Promise<CvUpload | null> {
  const { rows } = await db.query<CvUpload>(
    `DELETE FROM cv_uploads WHERE token_hash = $1 AND expires_at > now()
     RETURNING user_id AS "userId", name, file_name AS "fileName"`,
    [tokenHash],
  );
  return rows[0] ?? null;
}
