import { pool } from "../../../shared/db/db.js";
import type { GoogleProfile, SavedUser, User } from "../types/users.types.js";

export async function upsertGoogleUser(profile: GoogleProfile): Promise<SavedUser> {
  const { rows } = await pool.query<User & { isNew: boolean }>(
    `INSERT INTO users (google_sub, email, name, picture_url)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (google_sub) DO UPDATE
       SET email = EXCLUDED.email,
           name = EXCLUDED.name,
           picture_url = EXCLUDED.picture_url,
           updated_at = now()
     RETURNING id, email, name, picture_url AS "pictureUrl",
       -- xmax is 0 only for a row that was inserted, not updated
       (xmax = 0) AS "isNew"`,
    [profile.googleSub, profile.email, profile.name, profile.pictureUrl],
  );
  const { isNew, ...user } = rows[0]!;
  return { user, isNew };
}
