import { toInputFields } from "../../../shared/utils/inputFields.js";
import { parseFirstEvent, parseJobInput } from "../../jobs/utils/jobInput.js";
import type { NewPublicationInput } from "../types/publications.types.js";
import { parsePublicationInput } from "./publicationInput.js";

// Not in publicationInput.ts, because the job's parser uses that file.
export function parseNewPublicationInput(body: unknown): NewPublicationInput {
  const { job } = toInputFields(body);
  return {
    ...parsePublicationInput(body),
    job: job == null ? null : { input: parseJobInput(job), firstEvent: parseFirstEvent(job) },
  };
}
