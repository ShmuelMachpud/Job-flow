export const SUBMIT_METHODS = [
  "email",
  "website",
  "linkedin_message",
  "easy_apply",
  "whatsapp_or_phone",
  "referral",
  "other",
] as const;

// The channels that a message can go through.
export const MESSAGE_METHODS = [
  "linkedin_message",
  "whatsapp_or_phone",
  "email",
  "other",
] as const satisfies readonly SubmitMethod[];

export type SubmitMethod = (typeof SUBMIT_METHODS)[number];

// How a CV or a message is sent. Only recorded: nothing is sent from here.
export interface Submission {
  submitMethod: SubmitMethod | null;
  // The detail that fits the method: an email address, a link, a person. A website's is always a link.
  submitTo: string | null;
}
