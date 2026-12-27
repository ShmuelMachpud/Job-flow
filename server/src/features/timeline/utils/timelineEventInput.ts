import { HttpError } from "../../../shared/errors/httpError.js";
import {
  readChoice,
  readDate,
  readOptionalId,
  readOptionalText,
  toInputFields,
  type InputFields,
} from "../../../shared/utils/inputFields.js";
import { MESSAGE_METHODS, type Submission } from "../../submissions/types/submissions.types.js";
import { readSubmission } from "../../submissions/utils/submissionInput.js";
import type { EventType, TimelineEventInput } from "../types/timeline.types.js";

const MAX_NOTE_LENGTH = 2000;

export function parseTimelineEventInput(
  body: unknown,
  allowedTypes: readonly EventType[],
): TimelineEventInput {
  const fields = toInputFields(body);
  const type = readChoice(fields, "type", allowedTypes);
  const input = {
    type,
    date: readDate(fields, "date"),
    note: readOptionalText(fields, "note", MAX_NOTE_LENGTH),
    ...readEventSubmission(fields, type),
    cvId: type === "cv_sent" || type === "cv_ready" ? readOptionalId(fields, "cvId") : null,
  };
  if (input.type === "note" && input.note === null) throw new HttpError(400, "note is required");
  return input;
}

// Only a CV or a message is sent somewhere. The other types ignore these fields.
function readEventSubmission(fields: InputFields, type: EventType): Submission {
  if (type === "cv_sent") return readSubmission(fields);
  if (type === "message_sent" || type === "follow_up_sent") {
    return readSubmission(fields, MESSAGE_METHODS);
  }
  return { submitMethod: null, submitTo: null };
}
