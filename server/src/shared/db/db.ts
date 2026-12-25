import pg from "pg";
import { config } from "../config/config.js";

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  connectionTimeoutMillis: 5000,
});

// Without a listener, an error on an idle connection would crash the process.
pool.on("error", (err) => {
  console.error("Idle PostgreSQL client error:", err.message);
});

// What a dal function needs to run a query: the pool, or the client of an open transaction.
export type Queryable = Pick<pg.PoolClient, "query">;

// Everything that run does with the client is saved together, or not at all.
export async function withTransaction<T>(run: (client: Queryable) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  // A client that failed to roll back must not return to the pool.
  let broken = false;
  try {
    await client.query("BEGIN");
    const result = await run(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {
      broken = true;
    });
    throw err;
  } finally {
    client.release(broken);
  }
}
