-- Something the user wants to do again and again: an action, how many times, and every day or every week.
-- The progress is not stored: it is counted from the timeline.
CREATE TABLE goals (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id     integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  action      text NOT NULL CHECK (action IN ('cv_sent', 'message_sent', 'recruiter_call', 'interview')),
  target      integer NOT NULL CHECK (target > 0),
  period      text NOT NULL CHECK (period IN ('day', 'week')),
  -- NULL counts every platform. Without its platform a goal would count something else, so it is deleted too.
  platform_id integer REFERENCES platforms (id) ON DELETE CASCADE,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX goals_user_id_idx ON goals (user_id);
CREATE INDEX goals_platform_id_idx ON goals (platform_id);
