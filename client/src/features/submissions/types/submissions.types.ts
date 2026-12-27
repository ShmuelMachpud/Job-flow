export type SubmitMethod =
  | 'email'
  | 'website'
  | 'linkedin_message'
  | 'easy_apply'
  | 'whatsapp_or_phone'
  | 'referral'
  | 'other'

// How a CV or a message is sent
export interface Submission {
  submitMethod: SubmitMethod | null
  // The detail that fits the method: an email address, a link, a person. A website's is always a link.
  submitTo: string | null
}

// What the form's fields hold. An empty text means that there is no value.
export interface SubmissionValues {
  submitMethod: SubmitMethod | ''
  submitTo: string
}
