import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import type { Contact } from '../types/contacts.types.ts'
import { LINKEDIN_STATUS_LABELS } from '../utils/contactLabels.ts'

export function ContactDetails({ contact }: { contact: Contact }) {
  return (
    <Box
      component="dl"
      sx={{
        display: 'grid',
        gridTemplateColumns: 'max-content 1fr',
        columnGap: 3,
        rowGap: 1,
        m: 0,
      }}
    >
      {contact.phone && (
        <Detail label="טלפון">
          <Link href={`tel:${contact.phone.replace(/[^\d+*#]/g, '')}`} dir="ltr">
            {contact.phone}
          </Link>
        </Detail>
      )}
      {contact.email && (
        <Detail label="אימייל">
          <Link href={`mailto:${contact.email}`} dir="ltr">
            {contact.email}
          </Link>
        </Detail>
      )}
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
    </Box>
  )
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <Typography component="dt" sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
      <Typography component="dd" sx={{ m: 0, minWidth: 0, overflowWrap: 'anywhere' }}>
        {children}
      </Typography>
    </>
  )
}
