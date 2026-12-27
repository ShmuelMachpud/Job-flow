-- The versions of the user's CV. The files are kept here, because the server's disk does not survive a deploy.
CREATE TABLE cvs (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id    integer NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  name       text NOT NULL,
  file_name  text NOT NULL,
  file_type  text NOT NULL CHECK (file_type IN ('pdf', 'doc', 'docx')),
  content    bytea NOT NULL,
  -- Set when the user deletes a CV that was already sent. It leaves the list, and the timeline can still open it.
  removed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX cvs_user_id_idx ON cvs (user_id);
CREATE UNIQUE INDEX cvs_user_id_name_key ON cvs (user_id, lower(name)) WHERE removed_at IS NULL;

-- Which CV was sent. The foreign key refuses to delete a CV that an event still points to.
ALTER TABLE timeline_events
  ADD COLUMN cv_id integer REFERENCES cvs (id),
  ADD CONSTRAINT timeline_events_cv_check CHECK (cv_id IS NULL OR type = 'cv_sent');

CREATE INDEX timeline_events_cv_id_idx ON timeline_events (cv_id);

-- A removed CV is deleted for good with the last event that points to it. A trigger, because events are also
-- deleted along with their job or contact.
CREATE FUNCTION delete_unused_removed_cv() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  DELETE FROM cvs
  WHERE id = OLD.cv_id
    AND removed_at IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM timeline_events WHERE cv_id = OLD.cv_id);
  RETURN NULL;
END
$$;

CREATE TRIGGER timeline_events_delete_unused_cv
AFTER DELETE OR UPDATE OF cv_id ON timeline_events
FOR EACH ROW WHEN (OLD.cv_id IS NOT NULL)
EXECUTE FUNCTION delete_unused_removed_cv();
