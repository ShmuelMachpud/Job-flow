-- What the user said the publication is. 'other' is something else worth keeping, such as an event or a group.
-- A publication that has jobs is always shown as a job.
ALTER TABLE publications
  ADD COLUMN type text NOT NULL DEFAULT 'job' CHECK (type IN ('job', 'contact', 'other')),
  -- Closed by hand. Only for a publication without jobs, because jobs close it by themselves.
  ADD COLUMN closed boolean NOT NULL DEFAULT false;

UPDATE publications
SET type = CASE
  WHEN contact_id IS NOT NULL OR published_by_contact_id IS NOT NULL THEN 'contact'
  ELSE 'other'
END
WHERE NOT EXISTS (SELECT 1 FROM jobs WHERE jobs.publication_id = publications.id);
