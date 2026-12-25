import { HttpError } from "../../../shared/errors/httpError.js";
import {
  readChoice,
  readDate,
  readOptionalText,
  toInputFields,
} from "../../../shared/utils/inputFields.js";
import { EVENT_TYPES, type TimelineEventInput } from "../types/timeline.types.js";

const MAX_NOTE_LENGTH = 2000;

export function parseTimelineEventInput(body: unknown): TimelineEventInput {
  const fields = toInputFields(body);
  const input = {
    type: readChoice(fields, "type", EVENT_TYPES),
    date: readDate(fields, "date"),
    note: readOptionalText(fields, "note", MAX_NOTE_LENGTH),
  };
  if (input.type === "note" && input.note === null) throw new HttpError(400, "note is required");
  return input;
}
