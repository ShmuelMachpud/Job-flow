import Link from '@mui/material/Link'
import { Detail, DetailList } from '../../../shared/components/DetailList.tsx'
import type { Contact } from '../types/contacts.types.ts'
import { LINKEDIN_STATUS_LABELS } from '../utils/contactLabels.ts'

export function ContactDetails({ contact }: { contact: Contact }) {
  return (
    // Wide enough for most email addresses
    <DetailList minColumnWidth={220}>
      <Detail label="טלפון">
        {contact.phone && (
          <Link href={`tel:${contact.phone.replace(/[^\d+*#]/g, '')}`} dir="ltr">
            {contact.phone}
          </Link>
        )}
      </Detail>
      <Detail label="אימייל">
        {contact.email && (
          <Link href={`mailto:${contact.email}`} dir="ltr">
            {contact.email}
          </Link>
        )}
      </Detail>
      <Detail label="LinkedIn">
        {LINKEDIN_STATUS_LABELS[contact.linkedinStatus]}
        {contact.linkedinUrl && (
          <>
            {' · '}
            <Link href={contact.linkedinUrl} target="_blank" rel="noopener noreferrer">
              לפרופיל
            </Link>
          </>
        )}
      </Detail>
    </DetailList>
  )
}
