import { pool, type Queryable } from "../../../shared/db/db.js";
import { CLOSED_JOB_STAGES } from "../../timeline/types/timeline.types.js";
import type {
  PublicationContact,
  PublicationInput,
  PublicationRow,
  PublicationSource,
} from "../types/publications.types.js";

// Every query filters by user_id, so that a user can only reach their own publications.

const SELECT_PUBLICATION = `
  SELECT pu.id, pu.platform_id AS "platformId", p.name AS "platformName", pu.url, pu.text,
         pu.published_by_contact_id AS "publishedByContactId",
         COALESCE(pc.name, pu.published_by) AS "publishedBy", to_char(pu.published_date, 'YYYY-MM-DD') AS "publishedDate",
         pu.contact_id AS "contactId", pu.not_relevant AS "notRelevant",
         pu.type, pu.closed
  FROM publications pu
  JOIN platforms p ON p.id = pu.platform_id
  LEFT JOIN contacts pc ON pc.id = pu.published_by_contact_id`;

export async function findPublications(userId: number): Promise<PublicationRow[]> {
  const { rows } = await pool.query<PublicationRow>(
    `${SELECT_PUBLICATION} WHERE pu.user_id = $1 ORDER BY pu.id DESC`,
    [userId],
  );
  return rows;
}

export async function findPublication(userId: number, id: number): Promise<PublicationRow | null> {
  const { rows } = await pool.query<PublicationRow>(
    `${SELECT_PUBLICATION} WHERE pu.user_id = $1 AND pu.id = $2`,
    [userId, id],
  );
  return rows[0] ?? null;
}

// The user's contacts, each with the last event of being in touch, also through a job. A note, a CV
// that was only prepared and closing a job are not.
export async function findPublicationContacts(userId: number): Promise<PublicationContact[]> {
  const { rows } = await pool.query<PublicationContact>(
    `SELECT c.id, c.name,
            CASE WHEN e.type IS NOT NULL THEN
              json_build_object('type', e.type, 'date', to_char(e.event_date, 'YYYY-MM-DD'))
            END AS "lastEvent"
     FROM contacts c
     LEFT JOIN LATERAL (
       SELECT type, event_date FROM timeline_events
       WHERE (contact_id = c.id OR job_id IN (SELECT id FROM jobs WHERE jobs.contact_id = c.id))
         AND type <> ALL ($2)
       ORDER BY event_date DESC, id DESC
       LIMIT 1
     ) e ON true
     WHERE c.user_id = $1`,
    [userId, ["note", "cv_ready", ...CLOSED_JOB_STAGES]],
  );
  return rows;
}

// Returns the new publication's id.
export async function insertPublication(
  userId: number,
  input: PublicationInput,
  db: Queryable = pool,
): Promise<number> {
  const { rows } = await db.query<{ id: number }>(
    `INSERT INTO publications (user_id, platform_id, url, text, published_by, published_date, contact_id,
                               not_relevant, published_by_contact_id, type, closed)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING id`,
    [userId, ...toColumnValues(input)],
  );
  return rows[0]!.id;
}

// Finds the publication with the same link or text, and fills in the details it does not have yet.
// A publication with a different link or text is never the same one.
export async function completeMatchingPublication(
  userId: number,
  source: PublicationSource,
  db: Queryable,
): Promise<number | null> {
  const { rows } = await db.query<{ id: number }>(
    `UPDATE publications
     SET url = COALESCE(url, $3), text = COALESCE(text, $4),
         published_by =
           CASE WHEN published_by_contact_id IS NULL THEN COALESCE(published_by, $5) END,
         published_date = COALESCE(published_date, $6), updated_at = now()
     WHERE id = (
       SELECT id FROM publications
       WHERE user_id = $1 AND platform_id = $2
         AND (url = $3 OR text = $4)
         AND COALESCE(url = $3, true) AND COALESCE(text = $4, true)
       ORDER BY id
       LIMIT 1
     )
     RETURNING id`,
    [
      userId,
      source.platformId,
      source.url,
      source.text,
      source.publishedBy,
      source.publishedDate,
    ],
  );
  return rows[0]?.id ?? null;
}

export async function updatePublication(
  userId: number,
  id: number,
  input: PublicationInput,
): Promise<boolean> {
  const { rowCount } = await pool.query(
    `UPDATE publications
     SET platform_id = $3, url = $4, text = $5, published_by = $6, published_date = $7, contact_id = $8,
         not_relevant = $9, published_by_contact_id = $10,
         type = $11, closed = $12, updated_at = now()
     WHERE user_id = $1 AND id = $2`,
    [userId, id, ...toColumnValues(input)],
  );
  return rowCount === 1;
}

export async function deletePublication(userId: number, id: number): Promise<boolean> {
  const { rowCount } = await pool.query("DELETE FROM publications WHERE user_id = $1 AND id = $2", [
    userId,
    id,
  ]);
  return rowCount === 1;
}

// In the column order that insertPublication and updatePublication use.
function toColumnValues(input: PublicationInput): unknown[] {
  return [
    input.platformId,
    input.url,
    input.text,
    input.publishedBy,
    input.publishedDate,
    input.contactId,
    input.notRelevant,
    input.publishedByContactId,
    input.type,
    input.closed,
  ];
}
