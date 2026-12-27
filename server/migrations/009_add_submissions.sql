-- How a CV is submitted. For a job it is how to apply, and for a 'cv_sent' event it is what was actually done.
-- The events of a message have it too: the channel, and to whom.
-- submit_to is the detail that fits the method, such as an email address, a link or a person.
ALTER TABLE jobs
  ADD COLUMN submit_method text CHECK (
    submit_method IN ('email', 'website', 'linkedin_message', 'easy_apply', 'whatsapp_or_phone', 'referral', 'other')
  ),
  ADD COLUMN submit_to text,
  ADD CONSTRAINT jobs_submit_to_check CHECK (submit_to IS NULL OR submit_method IS NOT NULL);

ALTER TABLE timeline_events
  ADD COLUMN submit_method text CHECK (
    submit_method IN ('email', 'website', 'linkedin_message', 'easy_apply', 'whatsapp_or_phone', 'referral', 'other')
  ),
  ADD COLUMN submit_to text,
  ADD CONSTRAINT timeline_events_submit_to_check CHECK (submit_to IS NULL OR submit_method IS NOT NULL),
  ADD CONSTRAINT timeline_events_submission_check CHECK (submit_method IS NULL OR type IN ('cv_sent', 'message_sent', 'follow_up_sent'));

-- The link for applying becomes the detail of applying on a website. jobs.apply_url is no longer used, and
-- keeps its old values.
UPDATE jobs SET submit_method = 'website', submit_to = apply_url WHERE apply_url IS NOT NULL;
