-- Something the user has to do once, by a date. It can belong to a job or to a contact, and is deleted with it.
CREATE TABLE tasks (
  id           integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id      integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  title        text NOT NULL,
  due_date     date NOT NULL,
  -- A message that is ready to be copied and sent.
  message_text text,
  job_id       integer REFERENCES jobs (id) ON DELETE CASCADE,
  contact_id   integer REFERENCES contacts (id) ON DELETE CASCADE,
  -- NULL while the task is open.
  done_at      timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT tasks_owner_check CHECK (num_nonnulls(job_id, contact_id) <= 1)
);

CREATE INDEX tasks_user_id_idx ON tasks (user_id);
CREATE INDEX tasks_job_id_idx ON tasks (job_id);
CREATE INDEX tasks_contact_id_idx ON tasks (contact_id);

-- Every follow-up date becomes a task. The columns are no longer used, and keep their old values.
INSERT INTO tasks (user_id, title, due_date, contact_id)
SELECT user_id, 'לחזור ל-' || name, follow_up_date, id
FROM contacts
WHERE follow_up_date IS NOT NULL
ORDER BY id;

-- The date of a closed job was not shown anywhere, so it does not become a task. The stage is found the same
-- way as in jobs.dal.ts.
INSERT INTO tasks (user_id, title, due_date, job_id)
SELECT j.user_id, 'לחזור בנוגע למשרה', j.follow_up_date, j.id
FROM jobs j
LEFT JOIN LATERAL (
  SELECT e.type
  FROM timeline_events e
  WHERE e.job_id = j.id
    AND e.type NOT IN ('message_sent', 'replied', 'call', 'follow_up_sent', 'note')
  ORDER BY LEAST(e.event_date, (e.created_at AT TIME ZONE 'Asia/Jerusalem')::date) DESC, e.id DESC
  LIMIT 1
) s ON true
WHERE j.follow_up_date IS NOT NULL
  AND (s.type IS NULL OR s.type NOT IN ('rejected', 'no_response', 'not_relevant'))
ORDER BY j.id;

COMMENT ON COLUMN contacts.follow_up_date IS 'No longer used: see tasks';
COMMENT ON COLUMN jobs.follow_up_date IS 'No longer used: see tasks';
