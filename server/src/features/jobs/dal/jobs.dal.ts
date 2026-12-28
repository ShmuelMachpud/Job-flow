import { pool, type Queryable } from "../../../shared/db/db.js";
import { JOB_STAGES } from "../../timeline/types/timeline.types.js";
import type { Job, JobInput } from "../types/jobs.types.js";

// Every query filters by user_id, so that a user can only reach their own jobs.

const STAGE_LIST = JOB_STAGES.map((stage) => `'${stage}'`).join(", ");

// A job with a publication shows the publication's details, and not its own.
// The stage is the last stage event. One with a future date, such as a planned interview, counts from the
// day it was added, so that closing the job before that date still closes it. The events' dates come from
// the user's calendar, so that day is taken in the users' time zone.
// A CV that is ready and a message set the stage only while there is no other stage, so that writing to someone
// or preparing another CV after sending one does not take the job back.
const SELECT_JOB = `
  SELECT j.id, j.role, j.company_id AS "companyId", COALESCE(co.name, j.client_name) AS "companyName",
         j.via_company_id AS "viaCompanyId", via.name AS "viaCompanyName", j.contact_id AS "contactId", c.name AS "contactName",
         j.publication_id AS "publicationId", pu.platform_id AS "platformId", p.name AS "platformName",
         CASE WHEN pu.id IS NULL THEN j.url ELSE pu.url END AS url, j.submit_method AS "submitMethod",
         j.submit_to AS "submitTo",
         CASE WHEN pu.id IS NULL THEN j.published_by ELSE COALESCE(pc.name, pu.published_by) END AS "publishedBy",
         pu.published_by_contact_id AS "publishedByContactId",
         to_char(CASE WHEN pu.id IS NULL THEN j.published_date ELSE pu.published_date END,
                 'YYYY-MM-DD') AS "publishedDate",
         j.location, j.work_mode AS "workMode", j.employment_scope AS "employmentScope",
         j.experience_level AS "experienceLevel", j.requirements,
         CASE WHEN pu.id IS NULL THEN j.post_text ELSE pu.text END AS "postText", j.notes, j.fit,
         s.type AS stage, to_char(s.event_date, 'YYYY-MM-DD') AS "stageDate",
         ARRAY(SELECT stages.type
               FROM unnest(ARRAY[${STAGE_LIST}]) WITH ORDINALITY AS stages (type, position)
               WHERE EXISTS (SELECT 1 FROM timeline_events e WHERE e.job_id = j.id AND e.type = stages.type)
               ORDER BY stages.position) AS stages,
         (SELECT to_char(min(t.due_date), 'YYYY-MM-DD')
          FROM tasks t
          WHERE t.job_id = j.id AND t.done_at IS NULL) AS "nextTaskDate"
  FROM jobs j
  LEFT JOIN companies co ON co.id = j.company_id
  LEFT JOIN companies via ON via.id = j.via_company_id
  LEFT JOIN contacts c ON c.id = j.contact_id
  LEFT JOIN publications pu ON pu.id = j.publication_id
  LEFT JOIN contacts pc ON pc.id = pu.published_by_contact_id
  LEFT JOIN platforms p ON p.id = pu.platform_id
  LEFT JOIN LATERAL (
    SELECT e.type, e.event_date
    FROM timeline_events e
    WHERE e.job_id = j.id AND e.type IN (${STAGE_LIST})
    ORDER BY e.type IN ('cv_ready', 'message_sent'), LEAST(e.event_date, (e.created_at AT TIME ZONE 'Asia/Jerusalem')::date) DESC, e.id DESC
    LIMIT 1
  ) s ON true`;

export async function findJobs(userId: number): Promise<Job[]> {
  const { rows } = await pool.query<Job>(
    `${SELECT_JOB} WHERE j.user_id = $1 ORDER BY j.id DESC`,
    [userId],
  );
  return rows;
}

export async function findJob(userId: number, id: number): Promise<Job | null> {
  const { rows } = await pool.query<Job>(`${SELECT_JOB} WHERE j.user_id = $1 AND j.id = $2`, [
    userId,
    id,
  ]);
  return rows[0] ?? null;
}

// Returns the new job's id.
export async function insertJob(db: Queryable, userId: number, input: JobInput): Promise<number> {
  const { rows } = await db.query<{ id: number }>(
    `INSERT INTO jobs (user_id, role, company_id, client_name, contact_id, publication_id, url, submit_method,
                       published_by, published_date, location, work_mode, employment_scope,
                       experience_level, requirements, post_text, notes, via_company_id, submit_to, fit)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)
     RETURNING id`,
    [userId, ...toColumnValues(input)],
  );
  return rows[0]!.id;
}

export async function updateJob(
  db: Queryable,
  userId: number,
  id: number,
  input: JobInput,
): Promise<boolean> {
  const { rowCount } = await db.query(
    `UPDATE jobs
     SET role = $3, company_id = $4, client_name = $5, contact_id = $6, publication_id = $7, url = $8,
         submit_method = $9, published_by = $10, published_date = $11, location = $12, work_mode = $13,
         employment_scope = $14, experience_level = $15, requirements = $16, post_text = $17,
         notes = $18, via_company_id = $19, submit_to = $20, fit = $21,
         updated_at = now()
     WHERE user_id = $1 AND id = $2`,
    [userId, id, ...toColumnValues(input)],
  );
  return rowCount === 1;
}

export async function deleteJob(userId: number, id: number): Promise<boolean> {
  const { rowCount } = await pool.query("DELETE FROM jobs WHERE user_id = $1 AND id = $2", [
    userId,
    id,
  ]);
  return rowCount === 1;
}

// In the column order that insertJob and updateJob use.
function toColumnValues(input: JobInput): unknown[] {
  return [
    input.role,
    input.companyId,
    // The name of one of the companies is not copied, so that it follows the company.
    input.companyId === null ? input.companyName : null,
    input.contactId,
    input.publicationId,
    input.url,
    input.submitMethod,
    input.publishedBy,
    input.publishedDate,
    input.location,
    input.workMode,
    input.employmentScope,
    input.experienceLevel,
    input.requirements,
    input.postText,
    input.notes,
    input.viaCompanyId,
    input.submitTo,
    input.fit,
  ];
}
