import { sortItems, type Sort } from '../../../shared/utils/sort.ts'
import type { Contact } from '../types/contacts.types.ts'
import { LINKEDIN_STATUS_LABELS } from './contactLabels.ts'

export const CONTACT_SORT_KEYS = ['name', 'company', 'jobs', 'linkedin', 'next'] as const
export type ContactSortKey = (typeof CONTACT_SORT_KEYS)[number]

export const DEFAULT_CONTACT_SORT: Sort<ContactSortKey> = { key: 'name', direction: 'asc' }

export function sortContacts(
  contacts: Contact[],
  { key, direction }: Sort<ContactSortKey>,
): Contact[] {
  const getValue: Record<ContactSortKey, (contact: Contact) => string | null> = {
    name: (contact) => contact.name,
    company: (contact) => contact.companyName,
    // Not a column to sort by
    jobs: () => null,
    linkedin: (contact) => LINKEDIN_STATUS_LABELS[contact.linkedinStatus],
    next: (contact) => contact.nextTaskDate,
  }
  return sortItems(contacts, direction, getValue[key])
}
