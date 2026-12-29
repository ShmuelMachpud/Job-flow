-- What a goal's target was and since when, so that past days and weeks are compared to the target they had.
-- goals.target stays the current one.
CREATE TABLE goal_targets (
  goal_id    integer NOT NULL REFERENCES goals (id) ON DELETE CASCADE,
  start_date date NOT NULL,
  target     integer NOT NULL CHECK (target > 0),
  PRIMARY KEY (goal_id, start_date)
);

-- Earlier targets were not kept, so the current one counts since the goal was added.
INSERT INTO goal_targets (goal_id, start_date, target)
SELECT id, (created_at AT TIME ZONE 'Asia/Jerusalem')::date, target
FROM goals;
