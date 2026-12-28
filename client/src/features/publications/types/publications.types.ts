import type { PickedItem, PickedName } from '../../../shared/components/PickerField.tsx'
import type { NewJobInput } from '../../jobs/types/jobs.types.ts'
import type { EventType, JobStage } from '../../timeline/types/timeline.types.ts'

// A contact, or only a name for a page or a group
export type Publisher = PickedItem | PickedName

// "other" is something else worth keeping, such as an event or a group
export type PublicationType = 'job' | 'contact' | 'other'

export interface PublicationInput {
  // A publication that has jobs is always a job
  type: PublicationType
  platformId: number
  url: string | null
  text: string | null
  // The contact that published it, or null when it was a page or a group
  publishedByContactId: number | null
  // The publisher's name. The server ignores it when there is a contact.
  publishedBy: string | null
  // YYYY-MM-DD
  publishedDate: string | null
  contactId: number | null
  notRelevant: boolean
  // Closed by hand. Has no effect when there are jobs, which close it by themselves.
  closed: boolean
}

export interface NewPublicationInput extends PublicationInput {
  // Added together with the publication
  job: NewJobInput | null
}

export interface PublicationJob {
  id: number
  role: string
  companyName: string | null
  stage: JobStage | null
  // The link to apply through, or null when it is not on a website
  applyUrl: string | null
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
  // The publisher, the publication's own contact and the contacts of its jobs
  contacts: PublicationContact[]
}
