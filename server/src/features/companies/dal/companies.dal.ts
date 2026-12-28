import { pool, type Queryable } from "../../../shared/db/db.js";
import type { Company, CompanyInput } from "../types/companies.types.js";

// Every query filters by user_id, so that a user can only reach their own companies.

const COMPANY_COLUMNS = `id, name, type, careers_url AS "careersUrl",
  to_char(last_checked_date, 'YYYY-MM-DD') AS "lastCheckedDate"`;

export async function findCompanies(userId: number): Promise<Company[]> {
  const { rows } = await pool.query<Company>(
    `SELECT ${COMPANY_COLUMNS} FROM companies WHERE user_id = $1 ORDER BY lower(name)`,
    [userId],
  );
  return rows;
}

export async function findCompany(userId: number, id: number): Promise<Company | null> {
  const { rows } = await pool.query<Company>(
    `SELECT ${COMPANY_COLUMNS} FROM companies WHERE user_id = $1 AND id = $2`,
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
    `INSERT INTO companies (user_id, name, type, careers_url, last_checked_date)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${COMPANY_COLUMNS}`,
    [userId, input.name, input.type, input.careersUrl, input.lastCheckedDate],
  );
  return rows[0]!;
}

export async function updateCompany(
  userId: number,
  id: number,
  input: CompanyInput,
): Promise<Company | null> {
  const { rows } = await pool.query<Company>(
    `UPDATE companies
     SET name = $3, type = $4, careers_url = $5, last_checked_date = $6, updated_at = now()
     WHERE user_id = $1 AND id = $2
     RETURNING ${COMPANY_COLUMNS}`,
    [userId, id, input.name, input.type, input.careersUrl, input.lastCheckedDate],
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
