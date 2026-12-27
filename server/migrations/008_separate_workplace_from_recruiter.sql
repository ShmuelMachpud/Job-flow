-- A job's company is only its workplace. The agency, outsourcer or other company that recruits for the
-- workplace is via_company_id.
ALTER TABLE jobs ADD COLUMN via_company_id integer REFERENCES companies (id) ON DELETE SET NULL;
CREATE INDEX jobs_via_company_id_idx ON jobs (via_company_id);

COMMENT ON COLUMN jobs.company_id IS 'The workplace, when it is one of the companies';
COMMENT ON COLUMN jobs.client_name IS 'The workplace''s name or a short description, when it is not one of the companies';
COMMENT ON COLUMN jobs.via_company_id IS 'The company that recruits for the workplace';

-- Until now company_id was the recruiting company whenever the job had a client. An agency or an outsourcer
-- without a client is a recruiter too, for a workplace that is not known.
UPDATE jobs
SET via_company_id = jobs.company_id, company_id = NULL
FROM companies co
WHERE co.id = jobs.company_id
  AND (jobs.client_name IS NOT NULL OR co.type IN ('agency', 'outsourcing'));

-- A client that is already one of the user's companies becomes a link to it.
UPDATE jobs
SET company_id = co.id,
    client_name = NULL,
    via_company_id = NULLIF(jobs.via_company_id, co.id)
FROM companies co
WHERE jobs.company_id IS NULL
  AND co.user_id = jobs.user_id
  AND lower(co.name) = lower(trim(jobs.client_name));
