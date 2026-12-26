import { useState } from 'react'
import Button from '@mui/material/Button'
import Collapse from '@mui/material/Collapse'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { FormDialog } from '../../../shared/components/FormDialog.tsx'
import { PickerField } from '../../../shared/components/PickerField.tsx'
import { SelectField } from '../../../shared/components/SelectField.tsx'
import { getToday } from '../../../shared/utils/date.ts'
import { CompanyFormDialog } from '../../companies/components/CompanyFormDialog.tsx'
import { useCompanies } from '../../companies/hooks/useCompanies.ts'
import { ContactFormDialog } from '../../contacts/components/ContactFormDialog.tsx'
import { useContacts } from '../../contacts/hooks/useContacts.ts'
import { PlatformFormDialog } from '../../platforms/components/PlatformFormDialog.tsx'
import { usePlatforms } from '../../platforms/hooks/usePlatforms.ts'
import type { JobStage } from '../../timeline/types/timeline.types.ts'
import { JOB_STAGE_LABELS } from '../../timeline/utils/eventLabels.ts'
import type { NewJobInput } from '../types/jobs.types.ts'
import { getErrorText } from '../utils/jobErrors.ts'
import { isValidOptionalUrl, toJobInput, type JobFormValues } from '../utils/jobForm.ts'
import { NOT_APPLIED_LABEL } from '../utils/jobLabels.ts'
import { JobMoreFields } from './JobMoreFields.tsx'

const STAGE_OPTIONS: Record<JobStage | '', string> = { '': NOT_APPLIED_LABEL, ...JOB_STAGE_LABELS }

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
    type: 'company' | 'contact' | 'platform'
    name: string
  } | null>(null)
  const closeNewItem = () => setNewItem(null)

  const [values, setValues] = useState(initialValues)
  const [stage, setStage] = useState<JobStage | ''>('')
  const [stageDate, setStageDate] = useState(getToday)
  const [showMore, setShowMore] = useState(false)
  const [showInvalidUrls, setShowInvalidUrls] = useState(false)

  const change = (changes: Partial<JobFormValues>) => {
    setValues((current) => ({ ...current, ...changes }))
  }

  const urlInvalid = showInvalidUrls && !isValidOptionalUrl(values.url)

  const handleSubmit = async () => {
    const applyUrlOk = isValidOptionalUrl(values.applyUrl)
    if (!applyUrlOk) setShowMore(true)
    if (!applyUrlOk || !isValidOptionalUrl(values.url)) {
      setShowInvalidUrls(true)
      return false
    }
    await onSave({
      ...toJobInput(values),
      firstEvent: stage ? { type: stage, date: stageDate, note: null } : null,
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
        <PickerField
          label="חברה"
          value={values.company}
          items={companies.state}
          addLabel="הוספת חברה"
          loadErrorText="לא הצלחנו לטעון את החברות"
          onChange={(company) => change({ company })}
          onAdd={(name) => setNewItem({ type: 'company', name })}
        />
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
        {values.publicationId === null && (
          <>
            <PickerField
              label="פלטפורמה"
              value={values.platform}
              items={platforms.state}
              addLabel="הוספת פלטפורמה"
              loadErrorText="לא הצלחנו לטעון את הפלטפורמות"
              onChange={(platform) => change({ platform })}
              onAdd={(name) => setNewItem({ type: 'platform', name })}
            />
            <TextField
              label="קישור למשרה"
              value={values.url}
              onChange={(event) => change({ url: event.target.value })}
              error={urlInvalid}
              helperText={urlInvalid ? 'הקישור לא תקין' : undefined}
              slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'url', maxLength: 1900 } }}
            />
          </>
        )}
        {withStage && (
          <SelectField
            label="שלב"
            value={stage}
            labels={STAGE_OPTIONS}
            showEmpty
            onChange={setStage}
          />
        )}
        {withStage && stage !== '' && (
          <TextField
            label="מתי זה קרה"
            type="date"
            value={stageDate}
            onChange={(event) => setStageDate(event.target.value)}
            required
            slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: '2999-12-31' } }}
          />
        )}
        <TextField
          label="תאריך לחזרה"
          type="date"
          value={values.followUpDate}
          onChange={(event) => change({ followUpDate: event.target.value })}
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: '2999-12-31' } }}
        />
        <Button
          onClick={() => setShowMore(!showMore)}
          aria-expanded={showMore}
          sx={{ alignSelf: 'flex-start' }}
        >
          {showMore ? 'פחות פרטים' : 'עוד פרטים'}
        </Button>
        <Collapse in={showMore} unmountOnExit>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <JobMoreFields values={values} showInvalidUrl={showInvalidUrls} onChange={change} />
          </Stack>
        </Collapse>
      </FormDialog>

      {/* Outside the form, because React passes a submit in a dialog up to the form around it */}
      {newItem?.type === 'company' && (
        <CompanyFormDialog
          company={null}
          initialName={newItem.name}
          onSave={async (input) => change({ company: await companies.add(input) })}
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
