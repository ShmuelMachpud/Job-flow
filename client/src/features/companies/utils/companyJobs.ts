import type { Contact } from '../../contacts/types/contacts.types.ts'
import type { Job } from '../../jobs/types/jobs.types.ts'
import { isContactJob } from '../../jobs/utils/relatedJobs.ts'

// The jobs at the company itself, apart from those elsewhere that it recruits for or that its
// employees published or handle
export function groupCompanyJobs(jobs: Job[], companyId: number, employees: Contact[]) {
  const others = jobs.filter((job) => job.companyId !== companyId)
  return {
    atCompany: jobs.filter((job) => job.companyId === companyId),
    throughCompany: others.filter(
      (job) =>
        job.viaCompanyId === companyId || employees.some(({ id }) => isContactJob(job, id)),
    ),
  }
}

// Which employee connects the job to the company, or null when none does
export function getEmployeeNote(job: Job, employees: Contact[]): string | null {
  const publisher = employees.find(({ id }) => id === job.publishedByContactId)
  if (publisher) return `פורסם על ידי ${publisher.name}`
  const contact = employees.find(({ id }) => id === job.contactId)
  return contact ? `איש קשר: ${contact.name}` : null
}
