import { JOB_STAGES } from "../../timeline/types/timeline.types.js";

export const STAGE_LIST = JOB_STAGES.map((stage) => `'${stage}'`).join(", ");

// The stage is the last stage event. One with a future date, such as a planned interview, counts from the
// day it was added, so that closing the job before that date still closes it. The events' dates come from
// the user's calendar, so that day is taken in the users' time zone.
// A CV that is ready and a message set the stage only while there is no other stage, so that writing to someone
// or preparing another CV after sending one does not take the job back.
// Joins the stage as s, to a query that has the job as j.
export const JOIN_JOB_STAGE = `
  LEFT JOIN LATERAL (
    SELECT e.type, e.event_date
    FROM timeline_events e
    WHERE e.job_id = j.id AND e.type IN (${STAGE_LIST})
    ORDER BY e.type IN ('cv_ready', 'message_sent'), LEAST(e.event_date, (e.created_at AT TIME ZONE 'Asia/Jerusalem')::date) DESC, e.id DESC
    LIMIT 1
  ) s ON true`;
