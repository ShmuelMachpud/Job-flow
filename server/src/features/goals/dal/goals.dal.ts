import { pool } from "../../../shared/db/db.js";
import type { Goal, GoalInput } from "../types/goals.types.js";

// Every query filters by user_id, so that a user can only reach their own goals.

// The period starts today, or on Sunday, by the users' calendar and not the server's. An event with a future
// date, such as a planned interview, counts only when its day comes.
// The platform of a job's event is the job's. The platform of a contact's event is where the contact was found.
const SELECT_GOAL = `
  SELECT g.id, g.action, g.target, g.period, g.platform_id AS "platformId", p.name AS "platformName",
         (
           SELECT count(*)::integer
           FROM timeline_events e
           WHERE e.user_id = g.user_id
             AND (e.type = g.action OR (g.action = 'message_sent' AND e.type = 'follow_up_sent'))
             AND e.event_date <= d.today
             AND e.event_date >= CASE g.period
               WHEN 'day' THEN d.today
               ELSE d.today - extract(dow FROM d.today)::integer
             END
             AND (g.platform_id IS NULL OR EXISTS (
               SELECT 1
               FROM publications pu
               WHERE pu.platform_id = g.platform_id
                 AND (pu.id = (SELECT publication_id FROM jobs WHERE jobs.id = e.job_id)
                      OR e.contact_id IN (pu.contact_id, pu.published_by_contact_id))
             ))
         ) AS done
  FROM goals g
  CROSS JOIN (SELECT (now() AT TIME ZONE 'Asia/Jerusalem')::date AS today) d
  LEFT JOIN platforms p ON p.id = g.platform_id`;

export async function findGoals(userId: number): Promise<Goal[]> {
  const { rows } = await pool.query<Goal>(
    `${SELECT_GOAL} WHERE g.user_id = $1 ORDER BY g.period, g.id`,
    [userId],
  );
  return rows;
}

export async function findGoal(userId: number, id: number): Promise<Goal | null> {
  const { rows } = await pool.query<Goal>(`${SELECT_GOAL} WHERE g.user_id = $1 AND g.id = $2`, [
    userId,
    id,
  ]);
  return rows[0] ?? null;
}

// Returns the new goal's id.
export async function insertGoal(userId: number, input: GoalInput): Promise<number> {
  const { rows } = await pool.query<{ id: number }>(
    `INSERT INTO goals (user_id, action, target, period, platform_id)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [userId, ...toColumnValues(input)],
  );
  return rows[0]!.id;
}

export async function updateGoal(userId: number, id: number, input: GoalInput): Promise<void> {
  await pool.query(
    `UPDATE goals SET action = $3, target = $4, period = $5, platform_id = $6, updated_at = now()
     WHERE user_id = $1 AND id = $2`,
    [userId, id, ...toColumnValues(input)],
  );
}

export async function deleteGoal(userId: number, id: number): Promise<boolean> {
  const { rowCount } = await pool.query("DELETE FROM goals WHERE user_id = $1 AND id = $2", [
    userId,
    id,
  ]);
  return rowCount === 1;
}

// In the column order that insertGoal and updateGoal use.
function toColumnValues(input: GoalInput): unknown[] {
  return [input.action, input.target, input.period, input.platformId];
}
