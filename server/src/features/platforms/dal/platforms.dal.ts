import { pool, type Queryable } from "../../../shared/db/db.js";
import type { Platform, PlatformInput } from "../types/platforms.types.js";

// Every query filters by user_id, so that a user can only reach their own platforms.

export async function findPlatforms(userId: number): Promise<Platform[]> {
  const { rows } = await pool.query<Platform>(
    "SELECT id, name, url FROM platforms WHERE user_id = $1 ORDER BY lower(name)",
    [userId],
  );
  return rows;
}

export async function findPlatform(userId: number, id: number): Promise<Platform | null> {
  const { rows } = await pool.query<Platform>(
    "SELECT id, name, url FROM platforms WHERE user_id = $1 AND id = $2",
    [userId, id],
  );
  return rows[0] ?? null;
}

export async function insertPlatform(
  userId: number,
  input: PlatformInput,
  db: Queryable = pool,
): Promise<Platform> {
  const { rows } = await db.query<Platform>(
    "INSERT INTO platforms (user_id, name, url) VALUES ($1, $2, $3) RETURNING id, name, url",
    [userId, input.name, input.url],
  );
  return rows[0]!;
}

export async function updatePlatform(
  userId: number,
  id: number,
  input: PlatformInput,
): Promise<Platform | null> {
  const { rows } = await pool.query<Platform>(
    `UPDATE platforms SET name = $3, url = $4, updated_at = now()
     WHERE user_id = $1 AND id = $2
     RETURNING id, name, url`,
    [userId, id, input.name, input.url],
  );
  return rows[0] ?? null;
}

export async function deletePlatform(userId: number, id: number): Promise<boolean> {
  const { rowCount } = await pool.query("DELETE FROM platforms WHERE user_id = $1 AND id = $2", [
    userId,
    id,
  ]);
  return rowCount === 1;
}
