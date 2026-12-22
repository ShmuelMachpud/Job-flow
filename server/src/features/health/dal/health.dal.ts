import { pool } from "../../../shared/db/db.js";

export async function pingDatabase(): Promise<void> {
  await pool.query("SELECT 1");
}
