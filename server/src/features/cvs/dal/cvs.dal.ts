import { pool, type Queryable } from "../../../shared/db/db.js";
import type { Cv, CvFile, NewCvInput } from "../types/cvs.types.js";

// Every query filters by user_id, so that a user can only reach their own CVs.

const CV_COLUMNS = `id, name, file_name AS "fileName",
  to_char(created_at AT TIME ZONE 'Asia/Jerusalem', 'YYYY-MM-DD') AS "uploadedDate"`;

export async function findCvs(userId: number): Promise<Cv[]> {
  const { rows } = await pool.query<Cv>(
    `SELECT ${CV_COLUMNS} FROM cvs WHERE user_id = $1 AND removed_at IS NULL ORDER BY id DESC`,
    [userId],
  );
  return rows;
}

// Also true for a removed CV, which its events can keep.
export async function cvExists(userId: number, id: number): Promise<boolean> {
  const { rowCount } = await pool.query("SELECT 1 FROM cvs WHERE user_id = $1 AND id = $2", [
    userId,
    id,
  ]);
  return rowCount === 1;
}

// Also finds the file of a removed CV, for the timeline.
export async function findCvFile(userId: number, id: number): Promise<CvFile | null> {
  const { rows } = await pool.query<CvFile>(
    `SELECT file_name AS "fileName", file_type AS "fileType", content
     FROM cvs WHERE user_id = $1 AND id = $2`,
    [userId, id],
  );
  return rows[0] ?? null;
}

export async function insertCv(
  userId: number,
  input: NewCvInput,
  db: Queryable = pool,
): Promise<Cv> {
  const { rows } = await db.query<Cv>(
    `INSERT INTO cvs (user_id, name, file_name, file_type, content)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${CV_COLUMNS}`,
    [userId, input.name, input.fileName, input.fileType, input.content],
  );
  return rows[0]!;
}

export async function updateCvName(userId: number, id: number, name: string): Promise<Cv | null> {
  const { rows } = await pool.query<Cv>(
    `UPDATE cvs SET name = $3, updated_at = now()
     WHERE user_id = $1 AND id = $2 AND removed_at IS NULL
     RETURNING ${CV_COLUMNS}`,
    [userId, id, name],
  );
  return rows[0] ?? null;
}

export async function deleteCv(userId: number, id: number): Promise<boolean> {
  const { rowCount } = await pool.query(
    "DELETE FROM cvs WHERE user_id = $1 AND id = $2 AND removed_at IS NULL",
    [userId, id],
  );
  return rowCount === 1;
}

// Takes the CV off the list and keeps its file.
export async function markCvRemoved(userId: number, id: number): Promise<boolean> {
  const { rowCount } = await pool.query(
    `UPDATE cvs SET removed_at = now(), updated_at = now()
     WHERE user_id = $1 AND id = $2 AND removed_at IS NULL`,
    [userId, id],
  );
  return rowCount === 1;
}
