import { Fragment } from 'react'
import Link from '@mui/material/Link'
import { Link as RouterLink } from 'react-router'
import type { Contact } from '../types/contacts.types.ts'
import { CONTACT_TYPE_LABELS } from '../utils/contactLabels.ts'

interface ContactSummaryProps {
  contact: Contact
  // Links to the company's page. Not for use inside another link
  withLink?: boolean
  // For the company's own page, where its name is already known
  hideCompany?: boolean
}

// Job title, company and type, without the ones that are missing
export function ContactSummary({
  contact,
  withLink = false,
  hideCompany = false,
}: ContactSummaryProps) {
  const company = withLink ? (
    <Link component={RouterLink} to={`/companies/${contact.companyId}`}>
      {contact.companyName}
    </Link>
  ) : (
    contact.companyName
  )

  const parts = [
    contact.jobTitle,
    contact.companyId === null || hideCompany ? null : company,
    contact.type && CONTACT_TYPE_LABELS[contact.type],
  ].filter((part) => part !== null)

  return parts.map((part, index) => (
    <Fragment key={index}>
      {index > 0 && ' · '}
      <bdi>{part}</bdi>
    </Fragment>
  ))
}
