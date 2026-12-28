import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Collapse from '@mui/material/Collapse'
import Link from '@mui/material/Link'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { Link as RouterLink } from 'react-router'
import { FormDialog } from '../../../shared/components/FormDialog.tsx'
import { MoreFieldsButton } from '../../../shared/components/MoreFieldsButton.tsx'
import { PickerField, type PickedItem } from '../../../shared/components/PickerField.tsx'
import { SelectField } from '../../../shared/components/SelectField.tsx'
import { getToday } from '../../../shared/utils/date.ts'
import { getBoardApplyUrl, isJobPageUrl } from '../../../shared/utils/jobBoards.ts'
import { CompanyFormDialog } from '../../companies/components/CompanyFormDialog.tsx'
import { useCompanies } from '../../companies/hooks/useCompanies.ts'
import { ContactFormDialog } from '../../contacts/components/ContactFormDialog.tsx'
import { useContacts } from '../../contacts/hooks/useContacts.ts'
import type { PickedCv } from '../../cvs/types/cvs.types.ts'
import {
  RecruiterField,
  WorkplaceField,
  type JobCompanyField,
} from '../../jobs/components/JobCompanyFields.tsx'
import { JobMoreFields } from '../../jobs/components/JobMoreFields.tsx'
import { JobStageFields } from '../../jobs/components/JobStageFields.tsx'
import { SavedJobAlert } from '../../jobs/components/SavedJobAlert.tsx'
import { useSavedJobCheck } from '../../jobs/hooks/useSavedJobCheck.ts'
import {
  EMPTY_JOB_FORM,
  toFirstEvent,
  toJobInput,
  type JobFormValues,
} from '../../jobs/utils/jobForm.ts'
import type { PlatformType } from '../../platforms/types/platforms.types.ts'
import { usePlatforms } from '../../platforms/hooks/usePlatforms.ts'
import { SubmissionFields } from '../../submissions/components/SubmissionFields.tsx'
import type { SubmissionValues } from '../../submissions/types/submissions.types.ts'
import { isValidSubmission, toSubmission } from '../../submissions/utils/submissionForm.ts'
import type { JobStage } from '../../timeline/types/timeline.types.ts'
import type {
  NewPublicationInput,
  Publication,
  PublicationType,
  Publisher,
} from '../types/publications.types.ts'
import { getErrorText } from '../utils/publicationErrors.ts'
import { NEW_TITLES } from '../utils/publicationLabels.ts'
import { readSource } from '../utils/publicationSource.ts'
import { getPublisher, toPublisherInput } from '../utils/publisher.ts'
import { PublicationTypeField } from './PublicationTypeField.tsx'
import { PublisherField } from './PublisherField.tsx'

interface PublicationFormDialogProps {
  // The publication to edit, or null to add a new one
  publication: Publication | null
  // The type to start with
  initialType: PublicationType
  platform: PickedItem & { type?: PlatformType }
  // Finds a saved publication with the same link or text, so that a new one is not added twice
  findSaved?: (url: string | null, text: string | null) => Publication | undefined
  onSave: (input: NewPublicationInput) => Promise<unknown>
  onClose: () => void
}

function getOwnContact(publication: Publication | null): PickedItem | null {
  return publication?.contacts.find(({ id }) => id === publication.contactId) ?? null
}

export function PublicationFormDialog({
  publication,
  initialType,
  platform,
  findSaved,
  onSave,
  onClose,
}: PublicationFormDialogProps) {
  const contacts = useContacts()
  const companies = useCompanies()
  const platforms = usePlatforms()
  const [newItem, setNewItem] = useState<{
    field: 'publisher' | 'contact' | JobCompanyField
    name: string
  } | null>(null)
  const closeNewItem = () => setNewItem(null)

  const isNew = publication === null
  const [type, setType] = useState(initialType)
  const [platformId, setPlatformId] = useState(String(platform.id))
  const [text, setText] = useState(publication?.text ?? '')
  const [url, setUrl] = useState(publication?.url ?? '')
  const [urlInvalid, setUrlInvalid] = useState(false)
  const [saved, setSaved] = useState<Publication | null>(null)
  // A job board publishes its jobs by itself, and they are applied for on a site: the company's or the board's own
  const fromJobBoard = isNew && initialType === 'job' && platform.type === 'job_board'
  const [publisher, setPublisher] = useState<Publisher | null>(() => {
    if (publication) return getPublisher(publication)
    return fromJobBoard ? { id: null, name: platform.name } : null
  })
  const [publishedDate, setPublishedDate] = useState(publication?.publishedDate ?? '')
  const [contact, setContact] = useState(() => getOwnContact(publication))

  // The job of a new publication. Later, jobs are added from the publication's page.
  const withJob = isNew && type === 'job'
  const [job, setJob] = useState<JobFormValues>(() =>
    fromJobBoard
      ? { ...EMPTY_JOB_FORM, submission: { submitMethod: 'website', submitTo: '' } }
      : EMPTY_JOB_FORM,
  )
  const [stage, setStage] = useState<JobStage | ''>('')
  const [stageDate, setStageDate] = useState(getToday)
  const [cv, setCv] = useState<PickedCv | null>(null)
  const [showMore, setShowMore] = useState(false)
  const [showInvalidSubmission, setShowInvalidSubmission] = useState(false)
  const changeJob = (changes: Partial<JobFormValues>) => {
    setJob((current) => ({ ...current, ...changes }))
  }

  const savedJob = useSavedJobCheck()

  // Someone who shares a job of a job board only sends people to it, and is not the one to contact
  const isBoardJob = ({ submission }: JobFormValues) =>
    withJob && submission.submitMethod === 'website' && isJobPageUrl(toSubmission(submission).submitTo)
  const [contactPicked, setContactPicked] = useState(false)
  const changeSubmission = (submission: SubmissionValues) => {
    changeJob({ submission })
    const samePerson = contact !== null && contact.id === publisher?.id
    if (samePerson && !contactPicked && isBoardJob({ ...job, submission })) setContact(null)
  }

  // Some boards take the applications themselves, so the link to the job is also where to apply. It follows the
  // link until the user types another one.
  const changeSource = (nextText: string, nextUrl: string) => {
    const getApplyUrl = (typedText: string, typedUrl: string) =>
      getBoardApplyUrl(readSource(typedText, typedUrl)?.url ?? null) ?? ''
    const { submitMethod, submitTo } = job.submission
    if (fromJobBoard && submitMethod === 'website' && submitTo === getApplyUrl(text, url)) {
      changeJob({ submission: { submitMethod, submitTo: getApplyUrl(nextText, nextUrl) } })
    }
    setText(nextText)
    setUrl(nextUrl)
    setSaved(null)
  }

  // The contact and the publisher are the same person until the user picks someone else for the second
  const changePublisher = (next: Publisher | null) => {
    if (type !== 'contact' && !isBoardJob(job) && (contact === null || contact.id === publisher?.id)) {
      setContact(next !== null && next.id !== null ? next : null)
    }
    setPublisher(next)
  }
  const changeContact = (next: PickedItem | null) => {
    if (type === 'contact' && (publisher === null || publisher.id === contact?.id)) {
      setPublisher(next)
    }
    setContactPicked(true)
    setContact(next)
  }

  const platformItems = platforms.state.status === 'ready' ? platforms.state.items : [platform]
  const platformLabels = Object.fromEntries(platformItems.map(({ id, name }) => [id, name]))

  // Only what makes the type useful is required
  const canSave =
    !isNew ||
    {
      job: job.role.trim() !== '' && (stage === '' || stageDate !== ''),
      contact: contact !== null,
      other: text.trim() !== '' || url.trim() !== '',
    }[type]

  const handleSubmit = async () => {
    const source = readSource(text, url)
    const submissionOk = !withJob || isValidSubmission(job.submission)
    setUrlInvalid(!source)
    setShowInvalidSubmission(!submissionOk)
    if (!source || !submissionOk) return false

    const alreadySaved = findSaved?.(source.url, source.text)
    if (alreadySaved) {
      setSaved(alreadySaved)
      return false
    }

    const jobInput = toJobInput({ ...job, contact })
    if (withJob && !savedJob.canSaveJob({ ...jobInput, url: source.url })) return false

    await onSave({
      type,
      platformId: Number(platformId),
      ...source,
      ...toPublisherInput(publisher),
      publishedDate: publishedDate || null,
      contactId: contact?.id ?? null,
      notRelevant: publication?.notRelevant ?? false,
      closed: publication?.closed ?? false,
      job: withJob
        ? {
            ...jobInput,
            firstEvent: toFirstEvent(job, stage, stageDate, cv),
          }
        : null,
    })
    return true
  }

  const companyFieldProps = {
    values: job,
    companies: companies.state,
    onChange: changeJob,
    onAdd: (field: JobCompanyField, name: string) => setNewItem({ field, name }),
  }
  const publisherField = (
    <PublisherField
      value={publisher}
      contacts={contacts.state}
      onChange={changePublisher}
      onAddContact={(name) => setNewItem({ field: 'publisher', name })}
    />
  )
  const contactField = (
    <PickerField
      label={isNew && type === 'contact' ? 'איש קשר *' : 'איש קשר'}
      value={contact}
      items={contacts.state}
      addLabel="הוספת איש קשר"
      loadErrorText="לא הצלחנו לטעון את אנשי הקשר"
      allowSameName
      getDetail={(item) => item.companyName}
      onChange={changeContact}
      onAdd={(name) => setNewItem({ field: 'contact', name })}
    />
  )
  const textLabel = fromJobBoard
    ? 'תיאור ודרישות'
    : isNew && type !== 'job'
      ? 'הדבקת טקסט או קישור'
      : 'טקסט הפרסום'
  const submissionFields = (
    <SubmissionFields
      label="איך מגישים"
      values={job.submission}
      showInvalid={showInvalidSubmission}
      onChange={changeSubmission}
    />
  )
  const linkField = (
    <TextField
      label={fromJobBoard ? `קישור למשרה ב-${platform.name}` : 'קישור'}
      value={url}
      onChange={(event) => {
        changeSource(text, event.target.value)
        setUrlInvalid(false)
      }}
      error={urlInvalid}
      helperText={urlInvalid ? 'הקישור לא תקין' : undefined}
      slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'url', maxLength: 1900 } }}
    />
  )
  const textField = (
    <TextField
      label={textLabel}
      value={text}
      onChange={(event) => changeSource(event.target.value, url)}
      multiline
      minRows={3}
      maxRows={8}
      autoFocus={!withJob}
      slotProps={{ htmlInput: { dir: 'auto', maxLength: 10000 } }}
    />
  )
  const dateField = (
    <TextField
      label="תאריך פרסום"
      type="date"
      value={publishedDate}
      onChange={(event) => setPublishedDate(event.target.value)}
      slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: '2999-12-31' } }}
    />
  )

  return (
    <>
      <FormDialog
        title={fromJobBoard ? `משרה מ-${platform.name}` : isNew ? NEW_TITLES[type] : 'עריכת פרסום'}
        canSave={canSave}
        getErrorText={getErrorText}
        onSubmit={handleSubmit}
        onClose={onClose}
      >
        {/* A publication with jobs is always a job */}
        {publication?.jobs.length === 0 && <PublicationTypeField value={type} onChange={setType} />}
        {withJob && (
          <TextField
            label="תפקיד"
            required
            autoFocus
            value={job.role}
            onChange={(event) => changeJob({ role: event.target.value })}
            slotProps={{ htmlInput: { dir: 'auto', maxLength: 200 } }}
          />
        )}
        {type === 'job' && linkField}
        {textField}
        {withJob && (
          <>
            <WorkplaceField {...companyFieldProps} />
            {fromJobBoard ? submissionFields : <RecruiterField {...companyFieldProps} />}
          </>
        )}
        {type === 'contact' && contactField}
        {publisherField}
        {((type === 'job' && !fromJobBoard) || (type === 'other' && !isNew)) && contactField}
        {type !== 'job' && linkField}
        {withJob && !fromJobBoard && submissionFields}
        {!withJob && dateField}
        {!isNew && (
          <SelectField
            label="פלטפורמה"
            value={platformId}
            labels={platformLabels}
            onChange={setPlatformId}
          />
        )}
        {withJob && !showMore && <MoreFieldsButton onClick={() => setShowMore(true)} />}
        {withJob && (
          <Collapse in={showMore} unmountOnExit>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <JobStageFields
                stage={stage}
                date={stageDate}
                cv={cv}
                onStageChange={setStage}
                onDateChange={setStageDate}
                onCvChange={setCv}
              />
              {fromJobBoard && (
                <>
                  <RecruiterField {...companyFieldProps} />
                  {contactField}
                </>
              )}
              {dateField}
              <JobMoreFields values={job} withPublication onChange={changeJob} />
            </Stack>
          </Collapse>
        )}
        {savedJob.match && <SavedJobAlert match={savedJob.match} />}
        {saved && (
          <Alert severity="info">
            הפרסום הזה{' '}
            <Link component={RouterLink} to={`/publications/${saved.id}`}>
              כבר שמור כאן
            </Link>
            . משרה נוספת מוסיפים מהעמוד שלו.
          </Alert>
        )}
      </FormDialog>
      {/* Outside the form, because React passes a submit in a dialog up to the form around it */}
      {(newItem?.field === 'company' || newItem?.field === 'viaCompany') && (
        <CompanyFormDialog
          company={null}
          initialName={newItem.name}
          initialType={newItem.field === 'viaCompany' ? 'recruiter' : 'employer'}
          onSave={async (input) => changeJob({ [newItem.field]: await companies.add(input) })}
          onClose={closeNewItem}
        />
      )}
      {(newItem?.field === 'publisher' || newItem?.field === 'contact') && (
        <ContactFormDialog
          contact={null}
          initialName={newItem.name}
          onSave={async (input) => {
            const added = await contacts.add(input)
            if (newItem.field === 'publisher') changePublisher(added)
            else changeContact(added)
            // The contact's form can add a company too
            void companies.refresh()
          }}
          onClose={closeNewItem}
        />
      )}
    </>
  )
}
