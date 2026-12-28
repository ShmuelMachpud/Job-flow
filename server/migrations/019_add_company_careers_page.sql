-- A company with a careers page is one that the user follows: they look there for new jobs from time to time.
-- last_checked_date is the last time that they did, and null when they did not yet.
ALTER TABLE companies
  ADD COLUMN careers_url text,
  ADD COLUMN last_checked_date date;
