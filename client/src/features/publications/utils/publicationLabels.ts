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
}

export function getCountText(count: number): string {
  if (count === 0) return 'אין פרסומים'
  return count === 1 ? 'פרסום אחד' : `${count} פרסומים`
}

// Who published it, or the closest thing that is known
export function getPublicationTitle({ publishedBy, contacts, jobs }: Publication): string {
  return publishedBy ?? contacts[0]?.name ?? jobs[0]?.companyName ?? jobs[0]?.role ?? 'פרסום'
}

// null when nothing is linked to it yet
export function getPublicationType({ jobs, contacts }: Publication): PublicationType | null {
  if (jobs.length > 0) return 'job'
  return contacts.length > 0 ? 'contact' : null
}
