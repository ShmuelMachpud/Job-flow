import type { EventType, JobStage } from '../../timeline/types/timeline.types.ts'

export interface PublicationInput {
  platformId: number
  url: string | null
  text: string | null
  // The person, page or group that published it
  publishedBy: string | null
  // YYYY-MM-DD
  publishedDate: string | null
  contactId: number | null
  notRelevant: boolean
}

export interface PublicationJob {
  id: number
  role: string
  companyName: string | null
  stage: JobStage | null
}

export interface PublicationContact {
  id: number
  name: string
  // The last time the user and the contact were in touch, or null when they were not
  lastEvent: { type: EventType; date: string } | null
}

export type PublicationStatus = 'new' | 'in_progress' | 'closed' | 'not_relevant'

// Something found on a platform, such as a LinkedIn post or an ad on a job board
export interface Publication extends PublicationInput {
  id: number
  platformName: string
  // The server works it out from the jobs and contacts
  status: PublicationStatus
  jobs: PublicationJob[]
  // The publication's own contact and the contacts of its jobs
  contacts: PublicationContact[]
}

export type PublicationType = 'job' | 'contact'
