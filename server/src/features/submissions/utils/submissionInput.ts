import { HttpError } from "../../../shared/errors/httpError.js";
import {
  readOptionalChoice,
  readOptionalText,
  readOptionalUrl,
  type InputFields,
} from "../../../shared/utils/inputFields.js";
import { SUBMIT_METHODS, type Submission, type SubmitMethod } from "../types/submissions.types.js";

const MAX_SUBMIT_TO_LENGTH = 2000;

export function readSubmission(
  fields: InputFields,
  methods: readonly SubmitMethod[] = SUBMIT_METHODS,
): Submission {
  const submitMethod = readOptionalChoice(fields, "submitMethod", methods);
  const submitTo =
    submitMethod === "website"
      ? readOptionalUrl(fields, "submitTo")
      : readOptionalText(fields, "submitTo", MAX_SUBMIT_TO_LENGTH);
  if (submitTo !== null && submitMethod === null) {
    throw new HttpError(400, "submitTo needs a submitMethod");
  }
  return { submitMethod, submitTo };
}
