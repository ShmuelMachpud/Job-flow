import { pool, type Queryable } from "../../../shared/db/db.js";
import type { Contact, ContactInput, LinkedinStatus } from "../types/contacts.types.js";

// Every query filters by user_id, so that a user can only reach their own contacts.

// The date is read as text, because pg would turn it into a Date in the server's time zone.
const SELECT_CONTACT = `
  SELECT c.id, c.name, c.company_id AS "companyId", co.name AS "companyName",
         c.job_title AS "jobTitle", c.type, c.phone, c.email, c.linkedin_url AS "linkedinUrl",
         c.linkedin_status AS "linkedinStatus",
         (SELECT to_char(min(t.due_date), 'YYYY-MM-DD')
          FROM tasks t
          LEFT JOIN jobs j ON j.id = t.job_id
          WHERE COALESCE(t.contact_id, j.contact_id) = c.id AND t.done_at IS NULL) AS "nextTaskDate"
  FROM contacts c
  LEFT JOIN companies co ON co.id = c.company_id`;

export async function findContacts(userId: number): Promise<Contact[]> {
  const { rows } = await pool.query<Contact>(
    `${SELECT_CONTACT} WHERE c.user_id = $1 ORDER BY lower(c.name), c.id`,
    [userId],
  );
  return rows;
}

export async function findContact(userId: number, id: number): Promise<Contact | null> {
  const { rows } = await pool.query<Contact>(
    `${SELECT_CONTACT} WHERE c.user_id = $1 AND c.id = $2`,
    [userId, id],
  );
  return rows[0] ?? null;
}

// Returns the new contact's id.
export async function insertContact(
  userId: number,
  input: ContactInput,
  db: Queryable = pool,
): Promise<number> {
  const { rows } = await db.query<{ id: number }>(
    `INSERT INTO contacts (user_id, name, company_id, job_title, type, phone, email, linkedin_url,
                           linkedin_status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING id`,
    [userId, ...toColumnValues(input)],
  );
  return rows[0]!.id;
}

export async function updateContact(
  userId: number,
  id: number,
  input: ContactInput,
  db: Queryable = pool,
): Promise<boolean> {
  const { rowCount } = await db.query(
    `UPDATE contacts
     SET name = $3, company_id = $4, job_title = $5, type = $6, phone = $7, email = $8,
         linkedin_url = $9, linkedin_status = $10, updated_at = now()
     WHERE user_id = $1 AND id = $2`,
    [userId, id, ...toColumnValues(input)],
  );
  return rowCount === 1;
}

// A request does not take back a connection that already exists.
export async function raiseLinkedinStatus(
  db: Queryable,
  userId: number,
  id: number,
  status: LinkedinStatus,
): Promise<void> {
  await db.query(
    `UPDATE contacts SET linkedin_status = $3, updated_at = now()
     WHERE user_id = $1 AND id = $2 AND ($3 = 'connected' OR linkedin_status = 'not_connected')`,
    [userId, id, status],
  );
}

// Takes the status back to what the remaining events say, if it is still the one that was given.
export async function resetLinkedinStatus(
  db: Queryable,
  userId: number,
  id: number,
  status: LinkedinStatus,
): Promise<void> {
  await db.query(
    `UPDATE contacts c
     SET linkedin_status = COALESCE(
           (SELECT CASE e.type WHEN 'connection_accepted' THEN 'connected' ELSE 'requested' END
            FROM timeline_events e
            WHERE e.contact_id = c.id AND e.type IN ('connection_requested', 'connection_accepted')
            ORDER BY e.type = 'connection_accepted' DESC
            LIMIT 1),
           'not_connected'),
         updated_at = now()
     WHERE c.user_id = $1 AND c.id = $2 AND c.linkedin_status = $3`,
    [userId, id, status],
  );
}

export async function deleteContact(userId: number, id: number): Promise<boolean> {
  const { rowCount } = await pool.query("DELETE FROM contacts WHERE user_id = $1 AND id = $2", [
    userId,
    id,
  ]);
  return rowCount === 1;
}

// In the column order that insertContact and updateContact use.
function toColumnValues(input: ContactInput): unknown[] {
  return [
    input.name,
    input.companyId,
    input.jobTitle,
    input.type,
    input.phone,
    input.email,
    input.linkedinUrl,
    input.linkedinStatus,
  ];
}
