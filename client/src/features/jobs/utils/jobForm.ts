import type { PickedItem, PickedName } from '../../../shared/components/PickerField.tsx'
import { normalizeUrl } from '../../../shared/utils/url.ts'
import type { EmploymentScope, Job, JobInput, WorkMode } from '../types/jobs.types.ts'

// What the form's fields hold. An empty text means that there is no value.
export interface JobFormValues {
  role: string
  // The workplace. Without an id, it is a name or a description that is not one of the companies.
  company: PickedItem | PickedName | null
  // The company that recruits for the workplace
  viaCompany: PickedItem | null
  contact: PickedItem | null
  // When set, the platform, link, publisher, date and text belong to the publication
  publicationId: number | null
  platform: PickedItem | null
  url: string
  applyUrl: string
  publishedBy: string
  publishedDate: string
  location: string
  workMode: WorkMode | ''
  employmentScope: EmploymentScope | ''
  experienceLevel: string
  requirements: string
  postText: string
  notes: string
  followUpDate: string
}

export const EMPTY_JOB_FORM: JobFormValues = {
  role: '',
  company: null,
  viaCompany: null,
  contact: null,
  publicationId: null,
  platform: null,
  url: '',
  applyUrl: '',
  publishedBy: '',
  publishedDate: '',
  location: '',
  workMode: '',
  employmentScope: '',
  experienceLevel: '',
  requirements: '',
  postText: '',
  notes: '',
  followUpDate: '',
}

function toPickedItem(id: number | null, name: string | null): PickedItem | null {
  return id === null ? null : { id, name: name ?? '' }
}

export function getJobFormValues(job: Job): JobFormValues {
  return {
    role: job.role,
    company: job.companyName === null ? null : { id: job.companyId, name: job.companyName },
    viaCompany: toPickedItem(job.viaCompanyId, job.viaCompanyName),
    contact: toPickedItem(job.contactId, job.contactName),
    publicationId: job.publicationId,
    platform: toPickedItem(job.platformId, job.platformName),
    url: job.url ?? '',
    applyUrl: job.applyUrl ?? '',
    publishedBy: job.publishedBy ?? '',
    publishedDate: job.publishedDate ?? '',
    location: job.location ?? '',
    workMode: job.workMode ?? '',
    employmentScope: job.employmentScope ?? '',
    experienceLevel: job.experienceLevel ?? '',
    requirements: job.requirements ?? '',
    postText: job.postText ?? '',
    notes: job.notes ?? '',
    followUpDate: job.followUpDate ?? '',
  }
}

// Starts another job from the same publication, with only what its jobs share
export function getSamePublicationValues(job: Job): JobFormValues {
  const {
    company,
    viaCompany,
    contact,
    publicationId,
    platform,
    url,
    publishedBy,
    publishedDate,
    postText,
  } = getJobFormValues(job)
  return {
    ...EMPTY_JOB_FORM,
    company,
    viaCompany,
    contact,
    publicationId,
    platform,
    url,
    publishedBy,
    publishedDate,
    postText,
  }
}

// A link that is not valid becomes null, so check the links first
export function toJobInput(values: JobFormValues): JobInput {
  return {
    role: values.role.trim(),
    companyId: values.company?.id ?? null,
    companyName: values.company?.name ?? null,
    viaCompanyId: values.viaCompany?.id ?? null,
    contactId: values.contact?.id ?? null,
    publicationId: values.publicationId,
    platformId: values.platform?.id ?? null,
    url: normalizeUrl(values.url.trim()),
    applyUrl: normalizeUrl(values.applyUrl.trim()),
    publishedBy: values.publishedBy.trim() || null,
    publishedDate: values.publishedDate || null,
    location: values.location.trim() || null,
    workMode: values.workMode || null,
    employmentScope: values.employmentScope || null,
    experienceLevel: values.experienceLevel.trim() || null,
    requirements: values.requirements.trim() || null,
    postText: values.postText.trim() || null,
    notes: values.notes.trim() || null,
    followUpDate: values.followUpDate || null,
  }
}

export function isValidOptionalUrl(text: string): boolean {
  return text.trim() === '' || normalizeUrl(text.trim()) !== null
}
