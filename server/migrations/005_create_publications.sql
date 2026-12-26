-- What the user found on a platform: a LinkedIn post, an ad on a job board, a message in a group. It can lead
-- to several jobs, or only to a contact.
CREATE TABLE publications (
  id             integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id        integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  -- A platform that has publications cannot be deleted.
  platform_id    integer NOT NULL REFERENCES platforms (id),
  url            text,
  text           text,
  -- The person, page or group that published it.
  published_by   text,
  published_date date,
  -- Its own contact. The contacts of its jobs are not repeated here.
  contact_id     integer REFERENCES contacts (id) ON DELETE SET NULL,
  not_relevant   boolean NOT NULL DEFAULT false,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX publications_user_id_idx ON publications (user_id);
CREATE INDEX publications_platform_id_idx ON publications (platform_id);
CREATE INDEX publications_contact_id_idx ON publications (contact_id);

-- A job that has a publication takes its platform, link, publisher, date and text from there. The job's own
-- columns are for a job without a platform. jobs.platform_id is no longer used.
ALTER TABLE jobs ADD COLUMN publication_id integer REFERENCES publications (id);
CREATE INDEX jobs_publication_id_idx ON jobs (publication_id);

-- Every existing job with a platform gets a publication. Jobs with the same link and text share one, unless
-- both are missing. The old values stay in jobs, so nothing is lost.
CREATE TEMPORARY TABLE job_publications ON COMMIT DROP AS
SELECT id AS job_id,
       min(id) OVER (
         PARTITION BY user_id, platform_id, url, post_text, published_by, published_date,
                      CASE WHEN url IS NULL AND post_text IS NULL THEN id END
       ) AS first_job_id
FROM jobs
WHERE platform_id IS NOT NULL;

ALTER TABLE publications ADD COLUMN first_job_id integer;

INSERT INTO publications (user_id, platform_id, url, text, published_by, published_date, created_at,
                          first_job_id)
SELECT user_id, platform_id, url, post_text, published_by, published_date, created_at, id
FROM jobs
WHERE id IN (SELECT first_job_id FROM job_publications)
ORDER BY id;

UPDATE jobs
SET publication_id = p.id
FROM job_publications jp
JOIN publications p ON p.first_job_id = jp.first_job_id
WHERE jobs.id = jp.job_id;

ALTER TABLE publications DROP COLUMN first_job_id;
