import { pool, type Queryable } from "../../../shared/db/db.js";
import type { Goal, GoalInput } from "../types/goals.types.js";

// Every query filters by user_id, so that a user can only reach their own goals.

// A month of days, or three months of weeks.
const PAST_DAYS = 30;
const PAST_WEEKS = 13;

const TODAY = "(now() AT TIME ZONE 'Asia/Jerusalem')::date";

// The current period starts today, or on Sunday, by the users' calendar and not the server's. An event with a
// future date, such as a planned interview, counts only when its day comes.
// A past period shows since the goal has a target, with the last target that it had.
// The platform of a job's event is the job's. The platform of a contact's event is where the contact was found.
const SELECT_GOAL = `
  SELECT g.id, g.action, g.target, g.period, g.platform_id AS "platformId", p.name AS "platformName",
         h.done, h.history
  FROM goals g
  CROSS JOIN (SELECT ${TODAY} AS today) d
  CROSS JOIN LATERAL (
    SELECT CASE g.period WHEN 'day' THEN 1 ELSE 7 END AS days,
           CASE g.period WHEN 'day' THEN ${PAST_DAYS} ELSE ${PAST_WEEKS} END AS past,
           CASE g.period WHEN 'day' THEN d.today ELSE d.today - extract(dow FROM d.today)::integer END AS start
  ) cur
  CROSS JOIN LATERAL (
    SELECT max(c.done) FILTER (WHERE n = 0) AS done,
           COALESCE(
             json_agg(
               json_build_object('startDate', to_char(s.start, 'YYYY-MM-DD'), 'target', t.target, 'done', c.done)
               ORDER BY n
             ) FILTER (WHERE n > 0 AND t.target IS NOT NULL),
             '[]'
           ) AS history
    FROM generate_series(0, cur.past) n
    CROSS JOIN LATERAL (SELECT cur.start - n * cur.days AS start) s
    LEFT JOIN LATERAL (
      SELECT target
      FROM goal_targets
      WHERE goal_id = g.id AND start_date < s.start + cur.days
      ORDER BY start_date DESC
      LIMIT 1
    ) t ON true
    CROSS JOIN LATERAL (
      SELECT count(*)::integer AS done
      FROM timeline_events e
      WHERE e.user_id = g.user_id
        AND (e.type = g.action OR (g.action = 'message_sent' AND e.type = 'follow_up_sent'))
        AND e.event_date <= d.today
        AND e.event_date >= s.start
        AND e.event_date < s.start + cur.days
        AND (g.platform_id IS NULL OR EXISTS (
          SELECT 1
          FROM publications pu
          WHERE pu.platform_id = g.platform_id
            AND (pu.id = (SELECT publication_id FROM jobs WHERE jobs.id = e.job_id)
                 OR e.contact_id IN (pu.contact_id, pu.published_by_contact_id))
        ))
    ) c
  ) h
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
export async function insertGoal(
  db: Queryable,
  userId: number,
  input: GoalInput,
): Promise<number> {
  const { rows } = await db.query<{ id: number }>(
    `INSERT INTO goals (user_id, action, target, period, platform_id)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [userId, ...toColumnValues(input)],
  );
  return rows[0]!.id;
}

// Returns what the goal was before, or null when the user has no such goal.
export async function updateGoal(
  db: Queryable,
  userId: number,
  id: number,
  input: GoalInput,
): Promise<GoalInput | null> {
  const { rows } = await db.query<GoalInput>(
    `UPDATE goals g SET action = $3, target = $4, period = $5, platform_id = $6, updated_at = now()
     FROM (SELECT * FROM goals WHERE user_id = $1 AND id = $2 FOR UPDATE) old
     WHERE g.id = old.id
     RETURNING old.action, old.target, old.period, old.platform_id AS "platformId"`,
    [userId, id, ...toColumnValues(input)],
  );
  return rows[0] ?? null;
}

// The target from today on. The goal must be the user's own.
export async function saveGoalTarget(db: Queryable, goalId: number, target: number): Promise<void> {
  await db.query(
    `INSERT INTO goal_targets (goal_id, start_date, target)
     VALUES ($1, ${TODAY}, $2)
     ON CONFLICT (goal_id, start_date) DO UPDATE SET target = EXCLUDED.target`,
    [goalId, target],
  );
}

// Starts the goal's history again.
export async function deleteGoalTargets(db: Queryable, goalId: number): Promise<void> {
  await db.query("DELETE FROM goal_targets WHERE goal_id = $1", [goalId]);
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
