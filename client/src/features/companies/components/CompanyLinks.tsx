import type { ReactNode } from 'react'
import CircularProgress from '@mui/material/CircularProgress'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { ContactList } from '../../contacts/components/ContactList.tsx'
import { useContacts } from '../../contacts/hooks/useContacts.ts'
import { getErrorText as getContactErrorText } from '../../contacts/utils/contactErrors.ts'
import { JobList } from '../../jobs/components/JobList.tsx'
import { useJobs } from '../../jobs/hooks/useJobs.ts'
import { getErrorText as getJobErrorText } from '../../jobs/utils/jobErrors.ts'
import { putClosedLast } from '../../jobs/utils/relatedJobs.ts'
import { getEmployeeNote, groupCompanyJobs } from '../utils/companyJobs.ts'

// The company's employees and jobs
export function CompanyLinks({ companyId }: { companyId: number }) {
  const contacts = useContacts()
  const jobs = useJobs()

  if (contacts.state.status === 'error') {
    return (
      <LoadError
        text={getContactErrorText(contacts.state.error, 'לא הצלחנו לטעון את העובדים.')}
        onRetry={contacts.retry}
      />
    )
  }
  if (jobs.state.status === 'error') {
    return (
      <LoadError
        text={getJobErrorText(jobs.state.error, 'לא הצלחנו לטעון את המשרות.')}
        onRetry={jobs.retry}
      />
    )
  }
  if (contacts.state.status === 'loading' || jobs.state.status === 'loading') {
    return <CircularProgress aria-label="טוען" sx={{ alignSelf: 'center' }} />
  }

  const employees = contacts.state.items.filter((contact) => contact.companyId === companyId)
  const { atCompany, throughCompany } = groupCompanyJobs(jobs.state.items, companyId, employees)

  return (
    <>
      <Section title="עובדים" emptyText="אין אנשי קשר שעובדים בחברה.">
        {employees.length > 0 && <ContactList contacts={employees} hideCompany />}
      </Section>
      <Section title="משרות בחברה" emptyText="אין משרות בחברה עצמה.">
        {atCompany.length > 0 && <JobList jobs={putClosedLast(atCompany)} />}
      </Section>
      <Section
        title="משרות שפורסמו דרך החברה"
        description="משרות במקום אחר, שהחברה מגייסת אליהן או שקשורות לאחד העובדים שלה."
        emptyText="אין משרות שפורסמו דרך החברה."
      >
        {throughCompany.length > 0 && (
          <JobList
            jobs={putClosedLast(throughCompany)}
            getNote={(job) => getEmployeeNote(job, employees)}
          />
        )}
      </Section>
    </>
  )
}

interface SectionProps {
  title: string
  description?: string
  // Shown instead of the description when there is nothing in the section
  emptyText: string
  children: ReactNode
}

function Section({ title, description, emptyText, children }: SectionProps) {
  const text = children ? description : emptyText
  return (
    <Stack component="section" spacing={2}>
      <div>
        <Typography variant="h2">{title}</Typography>
        {text && <Typography sx={{ color: 'text.secondary', mt: 0.5 }}>{text}</Typography>}
      </div>
      {children}
    </Stack>
  )
}
