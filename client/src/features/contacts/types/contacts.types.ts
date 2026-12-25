export type ContactType =
  | 'hiring_manager'
  | 'company_recruiter'
  | 'external_recruiter'
  | 'employee_or_acquaintance'

export type LinkedinStatus = 'not_connected' | 'requested' | 'connected'

export interface ContactInput {
  name: string
  companyId: number | null
  jobTitle: string | null
  type: ContactType | null
  phone: string | null
  email: string | null
  linkedinUrl: string | null
  linkedinStatus: LinkedinStatus
  // YYYY-MM-DD
  followUpDate: string | null
}

export interface Contact extends ContactInput {
  id: number
  companyName: string | null
}
