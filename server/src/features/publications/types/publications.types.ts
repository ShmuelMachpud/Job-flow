import type { EventType, JobStage } from "../../timeline/types/timeline.types.js";

export interface PublicationInput {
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
}

export interface NewPublicationInput extends PublicationInput {
  // Set when the publication is a job, which is then added together with it.
  jobRole: string | null;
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
  // The publisher, the publication's own contact and the contacts of its jobs.
  contacts: PublicationContact[];
}
