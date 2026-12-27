import { HttpError } from "../../../shared/errors/httpError.js";
import {
  readDate,
  readOptionalId,
  readOptionalText,
  readOptionalTime,
  readText,
  toInputFields,
} from "../../../shared/utils/inputFields.js";
import type { TaskInput } from "../types/tasks.types.js";

const MAX_TITLE_LENGTH = 200;
// The same as an event's note, because the message can become one.
const MAX_MESSAGE_LENGTH = 2000;

export function parseTaskInput(body: unknown): TaskInput {
  const fields = toInputFields(body);
  const input = {
    title: readText(fields, "title", MAX_TITLE_LENGTH),
    dueDate: readDate(fields, "dueDate"),
    dueTime: readOptionalTime(fields, "dueTime"),
    messageText: readOptionalText(fields, "messageText", MAX_MESSAGE_LENGTH),
    jobId: readOptionalId(fields, "jobId"),
    contactId: readOptionalId(fields, "contactId"),
  };
  if (input.jobId !== null && input.contactId !== null) {
    throw new HttpError(400, "A task cannot have both a jobId and a contactId");
  }
  return input;
}
