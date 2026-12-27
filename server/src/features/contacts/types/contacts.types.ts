export const CONTACT_TYPES = [
  "hiring_manager",
  "company_recruiter",
  "external_recruiter",
  "employee_or_acquaintance",
] as const;
export type ContactType = (typeof CONTACT_TYPES)[number];

export const LINKEDIN_STATUSES = ["not_connected", "requested", "connected"] as const;
export type LinkedinStatus = (typeof LINKEDIN_STATUSES)[number];

export interface ContactInput {
  name: string;
  companyId: number | null;
  jobTitle: string | null;
  type: ContactType | null;
  phone: string | null;
  email: string | null;
  linkedinUrl: string | null;
  linkedinStatus: LinkedinStatus;
}

export interface Contact extends ContactInput {
  id: number;
  companyName: string | null;
  // The nearest date of the open tasks of the contact and of their jobs, as YYYY-MM-DD.
  nextTaskDate: string | null;
}
