import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import { Link as RouterLink } from 'react-router'
import { CellNote, DataTable, type Column } from '../../../shared/components/DataTable.tsx'
import { Monogram } from '../../../shared/components/Monogram.tsx'
import type { Sort } from '../../../shared/utils/sort.ts'
import type { Job } from '../../jobs/types/jobs.types.ts'
import { isContactJob } from '../../jobs/utils/relatedJobs.ts'
import { TaskDateChip } from '../../tasks/components/TaskDateChip.tsx'
import type { Contact } from '../types/contacts.types.ts'
import { CONTACT_TYPE_LABELS, LINKEDIN_STATUS_LABELS } from '../utils/contactLabels.ts'
import type { ContactSortKey } from '../utils/contactSort.ts'

// The rest of a contact's jobs are only counted
const MAX_JOBS = 2

interface ContactsTableProps {
  contacts: Contact[]
  // All the user's jobs
  jobs: Job[]
  sort: Sort<ContactSortKey>
  onSort: (key: ContactSortKey) => void
}

export function ContactsTable({ contacts, jobs, sort, onSort }: ContactsTableProps) {
  const columns: Column<Contact, ContactSortKey>[] = [
    {
      key: 'name',
      title: 'שם',
      width: '26%',
      render: (contact) => (
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Monogram name={contact.name} round />
          <div>
            <Link
              component={RouterLink}
              to={`/contacts/${contact.id}`}
              underline="hover"
              sx={{ fontWeight: 600, color: 'text.primary' }}
            >
              <bdi>{contact.name}</bdi>
            </Link>
            {contact.type && <CellNote>{CONTACT_TYPE_LABELS[contact.type]}</CellNote>}
          </div>
        </Box>
      ),
    },
    {
      key: 'company',
      title: 'חברה ותפקיד',
      width: '22%',
      render: (contact) => (
        <>
          {contact.companyId !== null && (
            <Link component={RouterLink} to={`/companies/${contact.companyId}`}>
              <bdi>{contact.companyName}</bdi>
            </Link>
          )}
          {contact.jobTitle && (
            <CellNote>
              <bdi>{contact.jobTitle}</bdi>
            </CellNote>
          )}
        </>
      ),
    },
    {
      key: 'jobs',
      title: 'המשרות שדרכו',
      unsortable: true,
      render: (contact) => {
        const own = jobs.filter((job) => isContactJob(job, contact.id))
        return (
          <>
            {own.slice(0, MAX_JOBS).map((job) => (
              <div key={job.id}>
                <Link component={RouterLink} to={`/jobs/${job.id}`}>
                  <bdi>{job.role}</bdi>
                </Link>
              </div>
            ))}
            {own.length > MAX_JOBS && <CellNote>ועוד {own.length - MAX_JOBS}</CellNote>}
          </>
        )
      },
    },
    {
      key: 'linkedin',
      title: 'LinkedIn',
      width: '13%',
      render: (contact) => LINKEDIN_STATUS_LABELS[contact.linkedinStatus],
    },
    {
      key: 'next',
      title: 'המשימה הבאה',
      width: '14%',
      render: (contact) => contact.nextTaskDate && <TaskDateChip date={contact.nextTaskDate} />,
    },
  ]

  return (
    <DataTable
      label="אנשי קשר"
      items={contacts}
      columns={columns}
      sort={sort}
      onSort={onSort}
      getLink={(contact) => `/contacts/${contact.id}`}
    />
  )
}
