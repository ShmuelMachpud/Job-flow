import type { Job } from "../../jobs/types/jobs.types.js";
import { cleanJobUrl } from "../../../shared/utils/jobBoards.js";

// The links of a saved job, cleaned like new ones. Some were saved before their board was known.
export function getJobLinks({ url, submitTo }: Pick<Job, "url" | "submitTo">): string[] {
  return [url, submitTo].filter((link) => link !== null).map(cleanJobUrl);
}
