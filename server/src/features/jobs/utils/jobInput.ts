import {
  readOptionalChoice,
  readOptionalDate,
  readOptionalId,
  readOptionalText,
  readOptionalUrl,
  readText,
  toInputFields,
} from "../../../shared/utils/inputFields.js";
import {
  MAX_PUBLICATION_TEXT_LENGTH,
  MAX_PUBLISHED_BY_LENGTH,
} from "../../publications/utils/publicationInput.js";
import { readSubmission } from "../../submissions/utils/submissionInput.js";
import { JOB_RECORD_TYPES, type TimelineEventInput } from "../../timeline/types/timeline.types.js";
import { parseTimelineEventInput } from "../../timeline/utils/timelineEventInput.js";
import { EMPLOYMENT_SCOPES, JOB_FITS, WORK_MODES, type JobInput } from "../types/jobs.types.js";

const MAX_TEXT_LENGTH = 200;
const MAX_LONG_TEXT_LENGTH = 5000;

export function parseJobInput(body: unknown): JobInput {
  const fields = toInputFields(body);
  return {
    role: readText(fields, "role", MAX_TEXT_LENGTH),
    companyId: readOptionalId(fields, "companyId"),
    companyName: readOptionalText(fields, "companyName", MAX_TEXT_LENGTH),
    viaCompanyId: readOptionalId(fields, "viaCompanyId"),
    contactId: readOptionalId(fields, "contactId"),
    publicationId: readOptionalId(fields, "publicationId"),
    platformId: readOptionalId(fields, "platformId"),
    url: readOptionalUrl(fields, "url"),
    ...readSubmission(fields),
    publishedBy: readOptionalText(fields, "publishedBy", MAX_PUBLISHED_BY_LENGTH),
    publishedDate: readOptionalDate(fields, "publishedDate"),
    location: readOptionalText(fields, "location", MAX_TEXT_LENGTH),
    workMode: readOptionalChoice(fields, "workMode", WORK_MODES),
    employmentScope: readOptionalChoice(fields, "employmentScope", EMPLOYMENT_SCOPES),
    experienceLevel: readOptionalText(fields, "experienceLevel", MAX_TEXT_LENGTH),
    requirements: readOptionalText(fields, "requirements", MAX_LONG_TEXT_LENGTH),
    postText: readOptionalText(fields, "postText", MAX_PUBLICATION_TEXT_LENGTH),
    notes: readOptionalText(fields, "notes", MAX_LONG_TEXT_LENGTH),
    fit: readOptionalChoice(fields, "fit", JOB_FITS),
  };
}

// A new job can come with its first event, for a job that the user has already applied to.
export function parseFirstEvent(body: unknown): TimelineEventInput | null {
  const { firstEvent } = toInputFields(body);
  if (firstEvent === undefined || firstEvent === null) return null;
  return parseTimelineEventInput(firstEvent, JOB_RECORD_TYPES);
}
