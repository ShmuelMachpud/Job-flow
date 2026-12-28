import type { JobInput } from "../../jobs/types/jobs.types.js";
import type { EventType, JobStage, TimelineEventInput } from "../../timeline/types/timeline.types.js";

// "other" is something else worth keeping, such as an event or a group.
export const PUBLICATION_TYPES = ["job", "contact", "other"] as const;
export type PublicationType = (typeof PUBLICATION_TYPES)[number];

export interface PublicationInput {
  // In the answer, a publication that has jobs is always a job.
  type: PublicationType;
  platformId: number;
  url: string | null;
  text: string | null;
  // The contact that published it, or null when it was a page or a group.
  publishedByContactId: number | null;
  // The publisher's name. With a contact, it is the contact's name and is not part of the input.
  publishedBy: string | null;
  // YYYY-MM-DD
  publishedDate: string | null;
  contactId: number | null;
  notRelevant: boolean;
  // Closed by hand. Has no effect when there are jobs, which close it by themselves.
  closed: boolean;
}

export interface NewPublicationInput extends PublicationInput {
  // Added together with the publication.
  job: { input: JobInput; firstEvent: TimelineEventInput | null } | null;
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
  // The link to apply through, or null when it is not on a website.
  applyUrl: string | null;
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
  // The publisher, the publication's own contact and the contacts of its jobs.
  contacts: PublicationContact[];
}
