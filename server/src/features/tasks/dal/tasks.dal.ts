import { pool, type Queryable } from "../../../shared/db/db.js";
import { JOIN_JOB_STAGE } from "../../jobs/dal/jobStage.sql.js";
import type { Task, TaskInput } from "../types/tasks.types.js";

// Every query filters by user_id, so that a user can only reach their own tasks.

const SELECT_TASK = `
  SELECT t.id, t.title, to_char(t.due_date, 'YYYY-MM-DD') AS "dueDate", to_char(t.due_time, 'HH24:MI') AS "dueTime",
         t.message_text AS "messageText", t.job_id AS "jobId", t.contact_id AS "contactId",
         j.role AS "jobRole", j.contact_id AS "jobContactId", c.name AS "contactName",
         COALESCE(jc.name, j.client_name) AS "jobCompanyName", via.name AS "jobViaCompanyName",
         cc.name AS "contactCompanyName", COALESCE(s.type, ce.type) AS "lastEventType",
         to_char(COALESCE(s.event_date, ce.event_date), 'YYYY-MM-DD') AS "lastEventDate",
         to_char(t.done_at AT TIME ZONE 'Asia/Jerusalem', 'YYYY-MM-DD') AS "doneDate"
  FROM tasks t
  LEFT JOIN jobs j ON j.id = t.job_id
  LEFT JOIN companies jc ON jc.id = j.company_id
  LEFT JOIN companies via ON via.id = j.via_company_id
  LEFT JOIN contacts c ON c.id = COALESCE(t.contact_id, j.contact_id)
  LEFT JOIN companies cc ON cc.id = c.company_id
  LEFT JOIN LATERAL (
    SELECT e.type, e.event_date
    FROM timeline_events e
    WHERE e.contact_id = t.contact_id AND e.type <> 'note'
    ORDER BY e.event_date DESC, e.id DESC
    LIMIT 1
  ) ce ON true
  ${JOIN_JOB_STAGE}`;

export async function findTasks(userId: number): Promise<Task[]> {
  const { rows } = await pool.query<Task>(
    `${SELECT_TASK} WHERE t.user_id = $1 ORDER BY t.due_date, t.due_time, t.id`,
    [userId],
  );
  return rows;
}

export async function findTask(userId: number, id: number): Promise<Task | null> {
  const { rows } = await pool.query<Task>(`${SELECT_TASK} WHERE t.user_id = $1 AND t.id = $2`, [
    userId,
    id,
  ]);
  return rows[0] ?? null;
}

// Returns the new task's id.
export async function insertTask(userId: number, input: TaskInput): Promise<number> {
  const { rows } = await pool.query<{ id: number }>(
    `INSERT INTO tasks (user_id, title, due_date, message_text, job_id, contact_id, due_time)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id`,
    [userId, ...toColumnValues(input)],
  );
  return rows[0]!.id;
}

export async function updateTask(userId: number, id: number, input: TaskInput): Promise<void> {
  await pool.query(
    `UPDATE tasks
     SET title = $3, due_date = $4, message_text = $5, job_id = $6, contact_id = $7, due_time = $8, updated_at = now()
     WHERE user_id = $1 AND id = $2`,
    [userId, id, ...toColumnValues(input)],
  );
}

// Returns false when the task is already done, or does not exist.
export async function markTaskDone(db: Queryable, userId: number, id: number): Promise<boolean> {
  const { rowCount } = await db.query(
    `UPDATE tasks SET done_at = now(), updated_at = now()
     WHERE user_id = $1 AND id = $2 AND done_at IS NULL`,
    [userId, id],
  );
  return rowCount === 1;
}

export async function markJobTasksDone(
  db: Queryable,
  userId: number,
  jobId: number,
): Promise<void> {
  await db.query(
    `UPDATE tasks SET done_at = now(), updated_at = now()
     WHERE user_id = $1 AND job_id = $2 AND done_at IS NULL`,
    [userId, jobId],
  );
}

export async function markTaskOpen(userId: number, id: number): Promise<void> {
  await pool.query(
    "UPDATE tasks SET done_at = NULL, updated_at = now() WHERE user_id = $1 AND id = $2",
    [userId, id],
  );
}

export async function deleteTask(userId: number, id: number): Promise<boolean> {
  const { rowCount } = await pool.query("DELETE FROM tasks WHERE user_id = $1 AND id = $2", [
    userId,
    id,
  ]);
  return rowCount === 1;
}

// In the column order that insertTask and updateTask use.
function toColumnValues(input: TaskInput): unknown[] {
  return [
    input.title,
    input.dueDate,
    input.messageText,
    input.jobId,
    input.contactId,
    input.dueTime,
  ];
}
