import { useState } from 'react'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import TextField from '@mui/material/TextField'
import { FormDialog } from '../../../shared/components/FormDialog.tsx'
import { getToday } from '../../../shared/utils/date.ts'
import { CvField } from '../../cvs/components/CvField.tsx'
import type { PickedCv } from '../../cvs/types/cvs.types.ts'
import { MessageFields } from '../../submissions/components/MessageFields.tsx'
import { SubmissionFields } from '../../submissions/components/SubmissionFields.tsx'
import type { Submission } from '../../submissions/types/submissions.types.ts'
import {
  EMPTY_SUBMISSION,
  getSubmissionValues,
  isValidSubmission,
  toSubmission,
} from '../../submissions/utils/submissionForm.ts'
import type {
  EventType,
  NewTimelineEventInput,
  TimelineEvent,
  TimelineOwner,
} from '../types/timeline.types.ts'
import { CLOSED_STAGES } from '../types/timeline.types.ts'
import { getErrorText } from '../utils/timelineErrors.ts'
import { EventTypeChips } from './EventTypeChips.tsx'
import { EventTypeField } from './EventTypeField.tsx'

interface EventFormDialogProps {
  ownerType: TimelineOwner['type']
  // The event to edit, or null to add a new one
  event: TimelineEvent | null
  title?: string
  // What to start a new event with. An empty type makes the user choose.
  initial?: { type: EventType | ''; note: string }
  // How a CV is submitted, to start a new 'cv_sent' event with
  submission?: Submission
  // Who a new message is probably to
  recipient?: string | null
  // The CV that is ready for the job, to start a new 'cv_sent' event with
  readyCv?: PickedCv | null
  // Whether a new event of a job can be a LinkedIn connection, which needs a contact
  withConnection?: boolean
  // The types to offer first for a new event. The others are one click away
  likelyTypes?: EventType[]
  // The job's open tasks. An event that closes the job offers to finish them too
  openTaskCount?: number
  extraAction?: { label: string; run: () => Promise<void> }
  onSave: (input: NewTimelineEventInput) => Promise<void>
  onClose: () => void
}

function isMessage(type: EventType): boolean {
  return type === 'message_sent' || type === 'follow_up_sent'
}

export function EventFormDialog({
  ownerType,
  event,
  title = event ? 'עריכת עדכון' : 'עדכון חדש',
  initial,
  submission,
  recipient = null,
  readyCv = null,
  withConnection = false,
  likelyTypes,
  openTaskCount = 0,
  extraAction,
  onSave,
  onClose,
}: EventFormDialogProps) {
  // A job's event can move its stage, so the user has to choose the type
  const [type, setType] = useState<EventType | ''>(
    event?.type ?? initial?.type ?? (ownerType === 'job' ? '' : 'message_sent'),
  )
  const [date, setDate] = useState(event?.date ?? getToday())
  const [note, setNote] = useState(event?.note ?? initial?.note ?? '')
  const [sent, setSent] = useState(() => {
    const initial = event?.type === 'cv_sent' ? event : submission
    return initial ? getSubmissionValues(initial) : EMPTY_SUBMISSION
  })
  const [message, setMessage] = useState(() =>
    event && isMessage(event.type)
      ? getSubmissionValues(event)
      : { ...EMPTY_SUBMISSION, submitTo: recipient ?? '' },
  )
  // Undefined until the user picks one or none
  const [pickedCv, setPickedCv] = useState<PickedCv | null | undefined>(() =>
    event && event.cvId !== null
      ? { id: event.cvId, name: event.cvName ?? '', removed: event.cvRemoved }
      : event
        ? null
        : undefined,
  )
  const [showAllTypes, setShowAllTypes] = useState(likelyTypes === undefined)
  const [finishTasks, setFinishTasks] = useState(true)
  const canFinishTasks = openTaskCount > 0 && CLOSED_STAGES.some((stage) => stage === type)
  const withCv = type === 'cv_sent' || type === 'cv_ready'
  const cv = pickedCv === undefined ? (type === 'cv_sent' ? readyCv : null) : pickedCv
  const [showInvalid, setShowInvalid] = useState(false)
  const noteRequired = type === 'note'

  const handleSubmit = async () => {
    if (type === '') return false
    const sentValues = type === 'cv_sent' ? sent : isMessage(type) ? message : EMPTY_SUBMISSION
    if (!isValidSubmission(sentValues)) {
      setShowInvalid(true)
      return false
    }
    await onSave({
      type,
      date,
      note: note.trim() || null,
      ...toSubmission(sentValues),
      cvId: withCv ? (cv?.id ?? null) : null,
      ...(canFinishTasks && { finishTasks }),
    })
    return true
  }

  return (
    <FormDialog
      title={title}
      canSave={type !== '' && date !== '' && (!noteRequired || note.trim() !== '')}
      getErrorText={getErrorText}
      onSubmit={handleSubmit}
      extraAction={extraAction}
      onClose={onClose}
    >
      {likelyTypes && !showAllTypes ? (
        <EventTypeChips
          types={likelyTypes}
          value={type}
          onChange={setType}
          onShowAll={() => setShowAllTypes(true)}
        />
      ) : (
        <EventTypeField
          ownerType={ownerType}
          withConnection={withConnection}
          // Came from the short list to look for something else
          autoOpen={likelyTypes !== undefined}
          value={type}
          onChange={setType}
        />
      )}
      <TextField
        label="תאריך"
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        required
        slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: '2999-12-31' } }}
      />
      {type === 'cv_sent' && (
        <SubmissionFields
          label="איך נשלחו"
          values={sent}
          showInvalid={showInvalid}
          onChange={setSent}
        />
      )}
      {withCv && <CvField ready={type === 'cv_ready'} value={cv} onChange={setPickedCv} />}
      {type !== '' && isMessage(type) && (
        <MessageFields
          values={message}
          hideRecipient={ownerType === 'contact'}
          onChange={setMessage}
        />
      )}
      <TextField
        label={type !== '' && isMessage(type) ? 'תוכן ההודעה' : 'פירוט'}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        required={noteRequired}
        multiline
        minRows={2}
        slotProps={{ htmlInput: { dir: 'auto', maxLength: 2000 } }}
      />
      {canFinishTasks && (
        <FormControlLabel
          control={
            <Checkbox checked={finishTasks} onChange={(e) => setFinishTasks(e.target.checked)} />
          }
          label={
            openTaskCount === 1
              ? 'לסיים גם את המשימה הפתוחה'
              : `לסיים גם את ${openTaskCount} המשימות הפתוחות`
          }
        />
      )}
    </FormDialog>
  )
}
