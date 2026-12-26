import { createJob } from '../../jobs/api/jobs.api.ts'
import { JobFormDialog } from '../../jobs/components/JobFormDialog.tsx'
import { EMPTY_JOB_FORM } from '../../jobs/utils/jobForm.ts'
import type { Publication } from '../types/publications.types.ts'

interface PublicationJobDialogProps {
  publication: Publication
  // Runs after the job is saved
  onSaved: () => Promise<void>
  onClose: () => void
}

// Adds a job that came from the publication
export function PublicationJobDialog({ publication, onSaved, onClose }: PublicationJobDialogProps) {
  const contact = publication.contacts.find(({ id }) => id === publication.contactId) ?? null
  return (
    <JobFormDialog
      title="משרה מהפרסום"
      initialValues={{ ...EMPTY_JOB_FORM, publicationId: publication.id, contact }}
      withStage
      onSave={async (input) => {
        await createJob(input)
        await onSaved()
      }}
      onClose={onClose}
    />
  )
}
