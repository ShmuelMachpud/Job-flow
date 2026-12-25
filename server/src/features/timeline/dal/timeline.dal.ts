import { pool } from "../../../shared/db/db.js";
import type { TimelineEvent, TimelineEventInput } from "../types/timeline.types.js";

// Every query filters by user_id, so that a user can only reach their own events.

const EVENT_COLUMNS = `id, contact_id AS "contactId", type,
  to_char(event_date, 'YYYY-MM-DD') AS date, note`;

export async function findContactEvents(
  userId: number,
  contactId: number,
): Promise<TimelineEvent[]> {
  const { rows } = await pool.query<TimelineEvent>(
    `SELECT ${EVENT_COLUMNS} FROM timeline_events
     WHERE user_id = $1 AND contact_id = $2
     ORDER BY event_date DESC, id DESC`,
    [userId, contactId],
  );
  return rows;
}

// Returns null when the user has no such contact.
export async function insertContactEvent(
  userId: number,
  contactId: number,
  input: TimelineEventInput,
): Promise<TimelineEvent | null> {
  const { rows } = await pool.query<TimelineEvent>(
    `INSERT INTO timeline_events (user_id, contact_id, type, event_date, note)
     SELECT user_id, id, $3, $4, $5 FROM contacts WHERE user_id = $1 AND id = $2
     RETURNING ${EVENT_COLUMNS}`,
    [userId, contactId, input.type, input.date, input.note],
  );
  return rows[0] ?? null;
}

export async function updateEvent(
  userId: number,
  id: number,
  input: TimelineEventInput,
): Promise<TimelineEvent | null> {
  const { rows } = await pool.query<TimelineEvent>(
    `UPDATE timeline_events SET type = $3, event_date = $4, note = $5, updated_at = now()
     WHERE user_id = $1 AND id = $2
     RETURNING ${EVENT_COLUMNS}`,
    [userId, id, input.type, input.date, input.note],
  );
  return rows[0] ?? null;
}

export async function deleteEvent(userId: number, id: number): Promise<boolean> {
  const { rowCount } = await pool.query(
    "DELETE FROM timeline_events WHERE user_id = $1 AND id = $2",
    [userId, id],
  );
  return rowCount === 1;
}
