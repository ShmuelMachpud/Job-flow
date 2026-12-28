-- What a platform holds. network: posts, people and jobs, such as LinkedIn. job_board: only jobs, which the board
-- itself publishes, such as Job Space.
ALTER TABLE platforms
  ADD COLUMN type text NOT NULL DEFAULT 'network' CHECK (type IN ('network', 'job_board'));

-- Until now, Job Space was recognized by its name or its link.
UPDATE platforms SET type = 'job_board'
WHERE regexp_replace(lower(name), '[\s-]', '', 'g') = 'jobspace'
   OR url ~* '^https?://jobs\.ti-space\.com(/|$)';
