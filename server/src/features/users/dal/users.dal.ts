import { pool } from "../../../shared/db/db.js";
import type { GoogleProfile, User } from "../types/users.types.js";

export async function upsertGoogleUser(profile: GoogleProfile): Promise<User> {
  const { rows } = await pool.query<User>(
    `INSERT INTO users (google_sub, email, name, picture_url)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (google_sub) DO UPDATE
       SET email = EXCLUDED.email,
           name = EXCLUDED.name,
           picture_url = EXCLUDED.picture_url,
           updated_at = now()
     RETURNING id, email, name, picture_url AS "pictureUrl"`,
    [profile.googleSub, profile.email, profile.name, profile.pictureUrl],
  );
  return rows[0]!;
}
