import { pool, type Queryable } from "../../../shared/db/db.js";
import { CONNECTION_EVENT_TYPES } from "../types/timeline.types.js";
import type { TimelineEvent, TimelineEventInput } from "../types/timeline.types.js";

// Every query filters by user_id, so that a user can only reach their own events.

const EVENT_COLUMNS = `id, contact_id AS "contactId", job_id AS "jobId",
  (SELECT role FROM jobs WHERE jobs.id = job_id) AS "jobRole", type,
  to_char(event_date, 'YYYY-MM-DD') AS date, note,
  submit_method AS "submitMethod", submit_to AS "submitTo", cv_id AS "cvId",
  (SELECT name FROM cvs WHERE cvs.id = cv_id) AS "cvName",
  EXISTS (SELECT 1 FROM cvs WHERE cvs.id = cv_id AND removed_at IS NOT NULL) AS "cvRemoved"`;

// Also returns the events of the jobs that are linked to the contact.
export async function findContactEvents(
  userId: number,
  contactId: number,
): Promise<TimelineEvent[]> {
  const { rows } = await pool.query<TimelineEvent>(
    `SELECT ${EVENT_COLUMNS} FROM timeline_events
     WHERE user_id = $1
       AND (contact_id = $2 OR job_id IN (SELECT id FROM jobs WHERE jobs.contact_id = $2))
     ORDER BY event_date DESC, id DESC`,
    [userId, contactId],
  );
  return rows;
}

// Also returns the connection events of the job's contact.
export async function findJobEvents(userId: number, jobId: number): Promise<TimelineEvent[]> {
  const { rows } = await pool.query<TimelineEvent>(
    `SELECT ${EVENT_COLUMNS} FROM timeline_events
     WHERE user_id = $1
       AND (job_id = $2 OR (contact_id = (SELECT contact_id FROM jobs WHERE jobs.id = $2) AND type = ANY ($3)))
     ORDER BY event_date DESC, id DESC`,
    [userId, jobId, CONNECTION_EVENT_TYPES],
  );
  return rows;
}

export async function findEvent(userId: number, id: number): Promise<TimelineEvent | null> {
  const { rows } = await pool.query<TimelineEvent>(
    `SELECT ${EVENT_COLUMNS} FROM timeline_events WHERE user_id = $1 AND id = $2`,
    [userId, id],
  );
  return rows[0] ?? null;
}

// Returns null when the user has no such job, or when the job has no contact.
export async function findJobContactId(
  userId: number,
  jobId: number,
  db: Queryable,
): Promise<number | null> {
  const { rows } = await db.query<{ contactId: number | null }>(
    `SELECT contact_id AS "contactId" FROM jobs WHERE user_id = $1 AND id = $2`,
    [userId, jobId],
  );
  return rows[0]?.contactId ?? null;
}

// Returns null when the user has no such contact.
export async function insertContactEvent(
  userId: number,
  contactId: number,
  input: TimelineEventInput,
  db: Queryable = pool,
): Promise<TimelineEvent | null> {
  const { rows } = await db.query<TimelineEvent>(
    `INSERT INTO timeline_events (user_id, contact_id, type, event_date, note, submit_method, submit_to, cv_id)
     SELECT user_id, id, $3, $4, $5, $6, $7, $8 FROM contacts WHERE user_id = $1 AND id = $2
     RETURNING ${EVENT_COLUMNS}`,
    [userId, contactId, ...toColumnValues(input)],
  );
  return rows[0] ?? null;
}

// Returns null when the user has no such job.
export async function insertJobEvent(
  userId: number,
  jobId: number,
  input: TimelineEventInput,
  db: Queryable = pool,
): Promise<TimelineEvent | null> {
  const { rows } = await db.query<TimelineEvent>(
    `INSERT INTO timeline_events (user_id, job_id, type, event_date, note, submit_method, submit_to, cv_id)
     SELECT user_id, id, $3, $4, $5, $6, $7, $8 FROM jobs WHERE user_id = $1 AND id = $2
     RETURNING ${EVENT_COLUMNS}`,
    [userId, jobId, ...toColumnValues(input)],
  );
  return rows[0] ?? null;
}

export async function updateEvent(
  userId: number,
  id: number,
  input: TimelineEventInput,
  db: Queryable = pool,
): Promise<TimelineEvent | null> {
  const { rows } = await db.query<TimelineEvent>(
    `UPDATE timeline_events SET type = $3, event_date = $4, note = $5, submit_method = $6,
       submit_to = $7, cv_id = $8, updated_at = now()
     WHERE user_id = $1 AND id = $2
     RETURNING ${EVENT_COLUMNS}`,
    [userId, id, ...toColumnValues(input)],
  );
  return rows[0] ?? null;
}

export async function deleteEvent(
  userId: number,
  id: number,
  db: Queryable = pool,
): Promise<boolean> {
  const { rowCount } = await db.query(
    "DELETE FROM timeline_events WHERE user_id = $1 AND id = $2",
    [userId, id],
  );
  return rowCount === 1;
}

// In the column order that the inserts and updateEvent use.
function toColumnValues(input: TimelineEventInput): unknown[] {
  return [input.type, input.date, input.note, input.submitMethod, input.submitTo, input.cvId];
}
