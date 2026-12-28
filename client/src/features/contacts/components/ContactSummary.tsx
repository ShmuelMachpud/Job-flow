import { Fragment } from 'react'
import type { Contact } from '../types/contacts.types.ts'
import { CONTACT_TYPE_LABELS } from '../utils/contactLabels.ts'

interface ContactSummaryProps {
  contact: Contact
  // For the company's own page, where its name is already known
  hideCompany?: boolean
}

// Job title, company and type, without the ones that are missing
export function ContactSummary({ contact, hideCompany = false }: ContactSummaryProps) {
  const parts = [
    contact.jobTitle,
    hideCompany ? null : contact.companyName,
    contact.type && CONTACT_TYPE_LABELS[contact.type],
  ].filter((part) => part !== null)

  return parts.map((part, index) => (
    <Fragment key={index}>
      {index > 0 && ' · '}
      <bdi>{part}</bdi>
    </Fragment>
  ))
}
