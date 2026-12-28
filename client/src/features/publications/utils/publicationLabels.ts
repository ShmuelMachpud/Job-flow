import type {
  Publication,
  PublicationStatus,
  PublicationType,
} from '../types/publications.types.ts'

export const STATUS_LABELS: Record<PublicationStatus, string> = {
  new: 'לא טופל',
  in_progress: 'בטיפול',
  closed: 'סגור',
  not_relevant: 'לא רלוונטי',
}

export const TYPE_LABELS: Record<PublicationType, string> = {
  job: 'משרה',
  contact: 'איש קשר',
  other: 'אחר',
}

export function getCountText(count: number, onlyJobs = false): string {
  if (onlyJobs) {
    if (count === 0) return 'אין משרות'
    return count === 1 ? 'משרה אחת' : `${count} משרות`
  }
  if (count === 0) return 'אין פרסומים'
  return count === 1 ? 'פרסום אחד' : `${count} פרסומים`
}

// The role of its job, or the closest thing that is known
export function getPublicationTitle({ publishedBy, contacts, jobs, url }: Publication): string {
  const [job, ...otherJobs] = jobs
  if (job) {
    if (otherJobs.length === 0) return job.role
    return `${job.role} ועוד ${otherJobs.length === 1 ? 'משרה' : `${otherJobs.length} משרות`}`
  }
  return (
    publishedBy ??
    contacts[0]?.name ??
    // Tells apart publications that are only a link
    (url ? new URL(url).hostname.replace(/^www\./, '') : 'פרסום')
  )
}

export const PUBLICATION_TYPES = Object.keys(TYPE_LABELS) as PublicationType[]

export const TYPE_DESCRIPTIONS: Record<PublicationType, string> = {
  job: 'משרה אחת או יותר. תופיע גם במסך המשרות',
  contact: 'מישהו ששווה להכיר, בלי משרה מסוימת',
  other: 'למשל אירוע גיוס, קבוצה, חברה לעקוב אחריה או טיפ',
}

// The titles of the form that adds each type
export const NEW_TITLES: Record<PublicationType, string> = {
  job: 'פרסום של משרה',
  contact: 'פרסום של איש קשר',
  other: 'פרסום אחר',
}
