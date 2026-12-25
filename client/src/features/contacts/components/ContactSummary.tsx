import { Fragment } from 'react'
import type { Contact } from '../types/contacts.types.ts'
import { CONTACT_TYPE_LABELS } from '../utils/contactLabels.ts'

// Job title, company and type, without the ones that are missing
export function ContactSummary({ contact }: { contact: Contact }) {
  const parts = [
    contact.jobTitle,
    contact.companyName,
    contact.type && CONTACT_TYPE_LABELS[contact.type],
  ].filter((part) => part !== null)

  return parts.map((part, index) => (
    <Fragment key={index}>
      {index > 0 && ' · '}
      <bdi>{part}</bdi>
    </Fragment>
  ))
}
