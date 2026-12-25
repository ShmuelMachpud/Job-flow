CREATE TABLE companies (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id    integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  name       text NOT NULL,
  type       text NOT NULL CHECK (type IN ('employer', 'agency', 'outsourcing')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Also serves lookups by user_id.
CREATE UNIQUE INDEX companies_user_id_name_key ON companies (user_id, lower(name));

-- Recruiters, hiring managers and other people. A contact does not need a company or a job.
CREATE TABLE contacts (
  id              integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id         integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  company_id      integer REFERENCES companies (id) ON DELETE SET NULL,
  name            text NOT NULL,
  job_title       text,
  type            text CHECK (
    type IN ('hiring_manager', 'company_recruiter', 'external_recruiter', 'employee_or_acquaintance')
  ),
  phone           text,
  email           text,
  linkedin_url    text,
  linkedin_status text NOT NULL CHECK (linkedin_status IN ('not_connected', 'requested', 'connected')),
  follow_up_date  date,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX contacts_user_id_idx ON contacts (user_id);
CREATE INDEX contacts_company_id_idx ON contacts (company_id);

-- What happened and when. One table for all history: when jobs are added they get a job_id column here, so
-- that an event of a job that has a contact also shows in the contact's history.
CREATE TABLE timeline_events (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id    integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  contact_id integer NOT NULL REFERENCES contacts (id) ON DELETE CASCADE,
  type       text NOT NULL CHECK (type IN ('message_sent', 'cv_sent', 'replied', 'call', 'note')),
  event_date date NOT NULL,
  note       text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX timeline_events_user_id_idx ON timeline_events (user_id);
CREATE INDEX timeline_events_contact_id_idx ON timeline_events (contact_id);
