-- 'cv_ready' is a job stage: the CV is prepared, and nothing was sent yet.
-- The connection events are LinkedIn's. They belong to the contact, and also show on the contact's jobs.
ALTER TABLE timeline_events
  DROP CONSTRAINT timeline_events_type_check,
  ADD CONSTRAINT timeline_events_type_check CHECK (
    type IN (
      'cv_ready', 'message_sent', 'cv_sent', 'recruiter_call', 'interview', 'home_assignment', 'offer',
      'rejected', 'no_response', 'not_relevant',
      'replied', 'call', 'follow_up_sent', 'note', 'connection_requested', 'connection_accepted'
    )
  ),
  DROP CONSTRAINT timeline_events_cv_check,
  ADD CONSTRAINT timeline_events_cv_check CHECK (cv_id IS NULL OR type IN ('cv_ready', 'cv_sent')),
  ADD CONSTRAINT timeline_events_connection_check CHECK (
    type NOT IN ('connection_requested', 'connection_accepted') OR contact_id IS NOT NULL
  );

-- Optional, and in Israel time, like the date.
ALTER TABLE tasks ADD COLUMN due_time time;
