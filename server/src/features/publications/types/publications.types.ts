import type { EventType, JobStage } from "../../timeline/types/timeline.types.js";

export interface PublicationInput {
  platformId: number;
  url: string | null;
  text: string | null;
  // The person, page or group that published it.
  publishedBy: string | null;
  // YYYY-MM-DD
  publishedDate: string | null;
  contactId: number | null;
  notRelevant: boolean;
}

// What a job form knows about the publication it came from.
export type PublicationSource = Pick<
  PublicationInput,
  "platformId" | "url" | "text" | "publishedBy" | "publishedDate"
>;

export interface PublicationRow extends PublicationInput {
  id: number;
  platformName: string;
}

export interface PublicationJob {
  id: number;
  role: string;
  companyName: string | null;
  stage: JobStage | null;
}

export interface PublicationContact {
  id: number;
  name: string;
  // The last time the user and the contact were in touch, or null when they were not.
  lastEvent: { type: EventType; date: string } | null;
}

export type PublicationStatus = "new" | "in_progress" | "closed" | "not_relevant";

export interface Publication extends PublicationRow {
  status: PublicationStatus;
  jobs: PublicationJob[];
  // The publication's own contact and the contacts of its jobs.
  contacts: PublicationContact[];
}
