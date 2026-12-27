import { pool, type Queryable } from "../../../shared/db/db.js";
import type { Company, CompanyInput } from "../types/companies.types.js";

// Every query filters by user_id, so that a user can only reach their own companies.

export async function findCompanies(userId: number): Promise<Company[]> {
  const { rows } = await pool.query<Company>(
    "SELECT id, name, type FROM companies WHERE user_id = $1 ORDER BY lower(name)",
    [userId],
  );
  return rows;
}

export async function findCompany(userId: number, id: number): Promise<Company | null> {
  const { rows } = await pool.query<Company>(
    "SELECT id, name, type FROM companies WHERE user_id = $1 AND id = $2",
    [userId, id],
  );
  return rows[0] ?? null;
}

export async function insertCompany(
  userId: number,
  input: CompanyInput,
  db: Queryable = pool,
): Promise<Company> {
  const { rows } = await db.query<Company>(
    "INSERT INTO companies (user_id, name, type) VALUES ($1, $2, $3) RETURNING id, name, type",
    [userId, input.name, input.type],
  );
  return rows[0]!;
}

export async function updateCompany(
  userId: number,
  id: number,
  input: CompanyInput,
): Promise<Company | null> {
  const { rows } = await pool.query<Company>(
    `UPDATE companies SET name = $3, type = $4, updated_at = now()
     WHERE user_id = $1 AND id = $2
     RETURNING id, name, type`,
    [userId, id, input.name, input.type],
  );
  return rows[0] ?? null;
}

export async function deleteCompany(userId: number, id: number): Promise<boolean> {
  const { rowCount } = await pool.query("DELETE FROM companies WHERE user_id = $1 AND id = $2", [
    userId,
    id,
  ]);
  return rowCount === 1;
}
