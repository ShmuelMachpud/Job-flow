import type { JobInput } from "../types/jobs.types.js";

// Links the job to its publication, which holds these details instead of the job.
export function toPublishedJob(input: JobInput, publicationId: number): JobInput {
  return {
    ...input,
    publicationId,
    platformId: null,
    url: null,
    publishedBy: null,
    publishedDate: null,
    postText: null,
  };
}
