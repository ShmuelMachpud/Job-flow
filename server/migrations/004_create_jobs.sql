CREATE TABLE jobs (
  id               integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id          integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  role             text NOT NULL,
  company_id       integer REFERENCES companies (id) ON DELETE SET NULL,
  -- The real workplace, when the hiring company is an agency or an outsourcer.
  client_name      text,
  contact_id       integer REFERENCES contacts (id) ON DELETE SET NULL,
  platform_id      integer REFERENCES platforms (id) ON DELETE SET NULL,
  url              text,
  apply_url        text,
  -- The page or group that published the job.
  published_by     text,
  published_date   date,
  location         text,
  work_mode        text CHECK (work_mode IN ('office', 'hybrid', 'remote')),
  employment_scope text CHECK (employment_scope IN ('full_time', 'part_time')),
  experience_level text,
  requirements     text,
  post_text        text,
  notes            text,
  follow_up_date   date,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX jobs_user_id_idx ON jobs (user_id);
CREATE INDEX jobs_company_id_idx ON jobs (company_id);
CREATE INDEX jobs_contact_id_idx ON jobs (contact_id);
CREATE INDEX jobs_platform_id_idx ON jobs (platform_id);

-- An event belongs to a contact or to a job. A job's events reach its contact's history through the job, so
-- they follow the job when its contact changes, and stay with it when the contact is deleted.
-- A job's stage is not stored: it is the last stage in its events.
ALTER TABLE timeline_events
  ALTER COLUMN contact_id DROP NOT NULL,
  ADD COLUMN job_id integer REFERENCES jobs (id) ON DELETE CASCADE,
  ADD CONSTRAINT timeline_events_owner_check CHECK (num_nonnulls(contact_id, job_id) = 1),
  DROP CONSTRAINT timeline_events_type_check,
  ADD CONSTRAINT timeline_events_type_check CHECK (
    type IN (
      'message_sent', 'cv_sent', 'recruiter_call', 'interview', 'home_assignment', 'offer',
      'rejected', 'no_response', 'not_relevant',
      'replied', 'call', 'follow_up_sent', 'note'
    )
  );

CREATE INDEX timeline_events_job_id_idx ON timeline_events (job_id);
