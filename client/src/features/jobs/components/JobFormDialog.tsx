import { useState } from 'react'
import Collapse from '@mui/material/Collapse'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { FormDialog } from '../../../shared/components/FormDialog.tsx'
import { MoreFieldsButton } from '../../../shared/components/MoreFieldsButton.tsx'
import { PickerField } from '../../../shared/components/PickerField.tsx'
import { SelectField } from '../../../shared/components/SelectField.tsx'
import { getToday } from '../../../shared/utils/date.ts'
import { CompanyFormDialog } from '../../companies/components/CompanyFormDialog.tsx'
import { useCompanies } from '../../companies/hooks/useCompanies.ts'
import { ContactFormDialog } from '../../contacts/components/ContactFormDialog.tsx'
import { useContacts } from '../../contacts/hooks/useContacts.ts'
import type { PickedCv } from '../../cvs/types/cvs.types.ts'
import { PlatformFormDialog } from '../../platforms/components/PlatformFormDialog.tsx'
import { usePlatforms } from '../../platforms/hooks/usePlatforms.ts'
import { SubmissionFields } from '../../submissions/components/SubmissionFields.tsx'
import { isValidSubmission } from '../../submissions/utils/submissionForm.ts'
import type { JobStage } from '../../timeline/types/timeline.types.ts'
import { useSavedJobCheck } from '../hooks/useSavedJobCheck.ts'
import type { JobFit, NewJobInput } from '../types/jobs.types.ts'
import { getErrorText } from '../utils/jobErrors.ts'
import {
  isValidOptionalUrl,
  toFirstEvent,
  toJobInput,
  type JobFormValues,
} from '../utils/jobForm.ts'
import { FIT_LABELS } from '../utils/jobLabels.ts'
import { findPlatformByUrl } from '../utils/jobPlatform.ts'
import { RecruiterField, WorkplaceField, type JobCompanyField } from './JobCompanyFields.tsx'
import { JobMoreFields } from './JobMoreFields.tsx'
import { JobStageFields } from './JobStageFields.tsx'
import { SavedJobAlert } from './SavedJobAlert.tsx'

const FIT_OPTIONS: Record<JobFit | '', string> = { '': 'לא הוערך', ...FIT_LABELS }

interface JobFormDialogProps {
  title: string
  initialValues: JobFormValues
  // Asks for the current stage. Only for a new job: later, the stage changes in the job's timeline.
  withStage?: boolean
  onSave: (input: NewJobInput) => Promise<void>
  onClose: () => void
}

export function JobFormDialog({
  title,
  initialValues,
  withStage = false,
  onSave,
  onClose,
}: JobFormDialogProps) {
  const companies = useCompanies()
  const contacts = useContacts()
  const platforms = usePlatforms()
  const [newItem, setNewItem] = useState<{
    type: JobCompanyField | 'contact' | 'platform'
    name: string
  } | null>(null)
  const closeNewItem = () => setNewItem(null)

  const [values, setValues] = useState(initialValues)
  const [stage, setStage] = useState<JobStage | ''>('')
  const [stageDate, setStageDate] = useState(getToday)
  const [cv, setCv] = useState<PickedCv | null>(null)
  // A form that already has some of the other fields shows them all
  const [showMore, setShowMore] = useState(
    !withStage ||
      initialValues.viaCompany !== null ||
      initialValues.contact !== null ||
      initialValues.submission.submitMethod !== '',
  )
  const [showInvalidUrls, setShowInvalidUrls] = useState(false)
  const savedJob = useSavedJobCheck()

  const change = (changes: Partial<JobFormValues>) => {
    setValues((current) => ({ ...current, ...changes }))
  }

  // The link usually tells the platform. One that the user picked stays.
  const changeUrl = (url: string) => {
    const items = platforms.state.status === 'ready' ? platforms.state.items : []
    const wasFound = values.platform?.id === findPlatformByUrl(values.url, items)?.id
    change({ url, platform: wasFound ? findPlatformByUrl(url, items) : values.platform })
  }

  const companyFieldProps = {
    values,
    companies: companies.state,
    onChange: change,
    onAdd: (type: JobCompanyField, name: string) => setNewItem({ type, name }),
  }

  const urlInvalid = showInvalidUrls && !isValidOptionalUrl(values.url)

  const handleSubmit = async () => {
    if (!isValidSubmission(values.submission) || !isValidOptionalUrl(values.url)) {
      setShowInvalidUrls(true)
      return false
    }
    const input = toJobInput(values)
    // Only a new job is asked for its stage
    if (withStage && !savedJob.canSaveJob(input)) return false
    await onSave({
      ...input,
      firstEvent: toFirstEvent(values, stage, stageDate, cv),
    })
    return true
  }

  return (
    <>
      <FormDialog
        title={title}
        canSave={values.role.trim() !== '' && (stage === '' || stageDate !== '')}
        getErrorText={getErrorText}
        onSubmit={handleSubmit}
        onClose={onClose}
      >
        <TextField
          label="תפקיד"
          value={values.role}
          onChange={(event) => change({ role: event.target.value })}
          required
          autoFocus
          slotProps={{ htmlInput: { dir: 'auto', maxLength: 200 } }}
        />
        {values.publicationId === null && (
          <TextField
            label="קישור למשרה"
            value={values.url}
            onChange={(event) => changeUrl(event.target.value)}
            error={urlInvalid}
            helperText={
              urlInvalid
                ? 'הקישור לא תקין'
                : !showMore && values.platform && `פלטפורמה: ${values.platform.name}`
            }
            slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'url', maxLength: 1900 } }}
          />
        )}
        <WorkplaceField {...companyFieldProps} />
        {withStage && (
          <JobStageFields
            stage={stage}
            date={stageDate}
            cv={cv}
            onStageChange={setStage}
            onDateChange={setStageDate}
            onCvChange={setCv}
          />
        )}
        {!showMore && <MoreFieldsButton onClick={() => setShowMore(true)} />}
        <Collapse in={showMore} unmountOnExit>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {values.publicationId === null && (
              <PickerField
                label="פלטפורמה"
                value={values.platform}
                items={platforms.state}
                addLabel="הוספת פלטפורמה"
                loadErrorText="לא הצלחנו לטעון את הפלטפורמות"
                onChange={(platform) => change({ platform })}
                onAdd={(name) => setNewItem({ type: 'platform', name })}
              />
            )}
            <RecruiterField {...companyFieldProps} />
            <PickerField
              label="איש קשר"
              value={values.contact}
              items={contacts.state}
              addLabel="הוספת איש קשר"
              loadErrorText="לא הצלחנו לטעון את אנשי הקשר"
              allowSameName
              getDetail={(contact) => contact.companyName}
              onChange={(contact) => change({ contact })}
              onAdd={(name) => setNewItem({ type: 'contact', name })}
            />
            <SubmissionFields
              label="איך מגישים"
              values={values.submission}
              showInvalid={showInvalidUrls}
              onChange={(submission) => change({ submission })}
            />
            <SelectField
              label="התאמה"
              value={values.fit}
              labels={FIT_OPTIONS}
              onChange={(fit) => change({ fit })}
            />
            <JobMoreFields
              values={values}
              withPublication={values.publicationId !== null}
              onChange={change}
            />
          </Stack>
        </Collapse>
        {savedJob.match && <SavedJobAlert match={savedJob.match} />}
      </FormDialog>

      {/* Outside the form, because React passes a submit in a dialog up to the form around it */}
      {(newItem?.type === 'company' || newItem?.type === 'viaCompany') && (
        <CompanyFormDialog
          company={null}
          initialName={newItem.name}
          initialType={newItem.type === 'viaCompany' ? 'recruiter' : 'employer'}
          onSave={async (input) => change({ [newItem.type]: await companies.add(input) })}
          onClose={closeNewItem}
        />
      )}
      {newItem?.type === 'contact' && (
        <ContactFormDialog
          contact={null}
          initialName={newItem.name}
          onSave={async (input) => {
            change({ contact: await contacts.add(input) })
            // The contact's form can add a company too
            void companies.retry()
          }}
          onClose={closeNewItem}
        />
      )}
      {newItem?.type === 'platform' && (
        <PlatformFormDialog
          platform={null}
          initialName={newItem.name}
          onSave={async (input) => change({ platform: await platforms.add(input) })}
          onClose={closeNewItem}
        />
      )}
    </>
  )
}
