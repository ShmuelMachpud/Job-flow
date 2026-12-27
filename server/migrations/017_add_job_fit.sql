-- How well the job fits the user. NULL means that it was not assessed yet.
ALTER TABLE jobs ADD COLUMN fit text CHECK (fit IN ('good', 'borderline', 'poor'));
