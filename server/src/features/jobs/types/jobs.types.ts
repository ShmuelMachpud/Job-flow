import type { Submission } from "../../submissions/types/submissions.types.js";
import type { JobStage } from "../../timeline/types/timeline.types.js";

export const WORK_MODES = ["office", "hybrid", "remote"] as const;
export type WorkMode = (typeof WORK_MODES)[number];

export const EMPLOYMENT_SCOPES = ["full_time", "part_time"] as const;
export type EmploymentScope = (typeof EMPLOYMENT_SCOPES)[number];

// The submission is how to apply.
export interface JobInput extends Submission {
  role: string;
  // The workplace, and never the company that only recruits for it. companyId is null when the workplace is
  // not one of the companies, and then companyName is its name or a short description.
  companyId: number | null;
  companyName: string | null;
  // The agency, outsourcer or other company that recruits for the workplace.
  viaCompanyId: number | null;
  contactId: number | null;
  // Where the job was found. Every job with a platform has a publication, and takes platformId, url,
  // publishedBy, publishedDate and postText from it.
  publicationId: number | null;
  platformId: number | null;
  url: string | null;
  // The person, page or group that published the job.
  publishedBy: string | null;
  // Dates are YYYY-MM-DD.
  publishedDate: string | null;
  location: string | null;
  workMode: WorkMode | null;
  employmentScope: EmploymentScope | null;
  experienceLevel: string | null;
  requirements: string | null;
  postText: string | null;
  notes: string | null;
}

export interface Job extends JobInput {
  id: number;
  viaCompanyName: string | null;
  contactName: string | null;
  platformName: string | null;
  // The last stage in the job's timeline, or null when the user has not applied yet.
  stage: JobStage | null;
  stageDate: string | null;
  // The nearest date of the job's open tasks.
  nextTaskDate: string | null;
}
