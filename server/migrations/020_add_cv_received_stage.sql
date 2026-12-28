-- 'cv_received' is a job stage: the company or the recruiter confirmed that they got the CV.
ALTER TABLE timeline_events
  DROP CONSTRAINT timeline_events_type_check,
  ADD CONSTRAINT timeline_events_type_check CHECK (
    type IN (
      'cv_ready', 'message_sent', 'cv_sent', 'cv_received', 'recruiter_call', 'interview', 'home_assignment',
      'offer', 'rejected', 'no_response', 'not_relevant',
      'replied', 'call', 'follow_up_sent', 'note', 'connection_requested', 'connection_accepted'
    )
  );
