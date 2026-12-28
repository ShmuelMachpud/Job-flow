import { Related, RelatedList } from '../../../shared/components/RelatedList.tsx'
import type { Job } from '../types/jobs.types.ts'

// The people, the companies and the publication of a job. Shows nothing when there are none.
export function JobRelated({ job }: { job: Job }) {
  const publisherId = job.publishedByContactId === job.contactId ? null : job.publishedByContactId
  const ids = [job.contactId, publisherId, job.viaCompanyId, job.companyId, job.publicationId]
  if (ids.every((id) => id === null)) return null

  return (
    <RelatedList title="מקושר למשרה הזאת">
      {job.contactId !== null && (
        <Related kind="contact" relation="איש הקשר" to={`/contacts/${job.contactId}`}>
          <bdi>{job.contactName}</bdi>
        </Related>
      )}
      {publisherId !== null && (
        <Related kind="contact" relation="פורסם על ידי" to={`/contacts/${publisherId}`}>
          <bdi>{job.publishedBy}</bdi>
        </Related>
      )}
      {job.viaCompanyId !== null && (
        <Related kind="company" relation="החברה המגייסת" to={`/companies/${job.viaCompanyId}`}>
          <bdi>{job.viaCompanyName}</bdi>
        </Related>
      )}
      {job.companyId !== null && (
        <Related kind="company" relation="מקום העבודה" to={`/companies/${job.companyId}`}>
          <bdi>{job.companyName}</bdi>
        </Related>
      )}
      {job.publicationId !== null && (
        <Related kind="publication" relation="איפה מצאתי" to={`/publications/${job.publicationId}`}>
          הפרסום ב-<bdi>{job.platformName}</bdi>
        </Related>
      )}
    </RelatedList>
  )
}
