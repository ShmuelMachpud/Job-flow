import { useState, type ReactNode } from 'react'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Link as RouterLink } from 'react-router'
import { AddButton } from '../../../shared/components/AddButton.tsx'
import { DeleteDialog } from '../../../shared/components/DeleteDialog.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { RowActions } from '../../../shared/components/RowActions.tsx'
import { formatDate } from '../../../shared/utils/date.ts'
import { CvLink } from '../../cvs/components/CvLink.tsx'
import { SubmissionText } from '../../submissions/components/SubmissionText.tsx'
import type { PickedCv } from '../../cvs/types/cvs.types.ts'
import type { Submission } from '../../submissions/types/submissions.types.ts'
import { useTimeline } from '../hooks/useTimeline.ts'
import type { EventType, TimelineEvent, TimelineOwner } from '../types/timeline.types.ts'
import { EVENT_TYPE_LABELS } from '../utils/eventLabels.ts'
import { getErrorText } from '../utils/timelineErrors.ts'
import { EventFormDialog } from './EventFormDialog.tsx'
import { EventMarker } from './EventMarker.tsx'

interface OpenDialog {
  type: 'edit' | 'delete'
  event: TimelineEvent
}

interface TimelineProps {
  title: ReactNode
  owner: TimelineOwner
  // Whether the form of a new event is open. The page opens it when the timeline has no button of its own.
  adding: boolean
  onAddingChange: (adding: boolean) => void
  withAddButton?: boolean
  // The types to offer first for a new event
  likelyTypes?: EventType[]
  // The job's open tasks, which an event that closes the job can finish too
  openTaskCount?: number
  emptyText: string
  // How to apply for the job, which a new 'cv_sent' event starts with
  submission?: Submission
  // Who a message about the job is probably to
  recipient?: string | null
  // Whether the job has a contact, whose LinkedIn connection can be recorded here too
  withConnection?: boolean
  // Runs after an event is added, edited or deleted
  onChange?: () => void
}

// The last CV that was prepared. The events come newest first
function getReadyCv(events: TimelineEvent[]): PickedCv | null {
  const event = events.find(({ type, cvId }) => type === 'cv_ready' && cvId !== null)
  if (!event || event.cvId === null) return null
  return { id: event.cvId, name: event.cvName ?? '', removed: event.cvRemoved }
}

export function Timeline({
  title,
  owner,
  adding,
  onAddingChange,
  withAddButton = true,
  likelyTypes,
  openTaskCount,
  emptyText,
  submission,
  recipient,
  withConnection,
  onChange,
}: TimelineProps) {
  const { state, retry, add, edit, remove } = useTimeline(owner)
  const [dialog, setDialog] = useState<OpenDialog | null>(null)
  const closeDialog = () => setDialog(null)

  return (
    <Stack component="section" spacing={2}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h2">{title}</Typography>
        {withAddButton && <AddButton label="עדכון חדש" onClick={() => onAddingChange(true)} />}
      </Stack>

      {state.status === 'loading' && (
        <CircularProgress aria-label="טוען" sx={{ alignSelf: 'center' }} />
      )}

      {state.status === 'error' && (
        <LoadError
          text={getErrorText(state.error, 'לא הצלחנו לטעון את ציר הזמן.')}
          onRetry={retry}
        />
      )}

      {state.status === 'ready' && state.items.length === 0 && (
        <Typography sx={{ color: 'text.secondary' }}>{emptyText}</Typography>
      )}

      {state.status === 'ready' && state.items.length > 0 && (
        <Paper variant="outlined" component="ol" sx={{ m: 0, p: 2.5, listStyle: 'none' }}>
          {state.items.map((event, index) => {
            const label = `${EVENT_TYPE_LABELS[event.type]}, ${formatDate(event.date)}`
            const isLast = index === state.items.length - 1
            return (
              <Box component="li" key={event.id} sx={{ display: 'flex', gap: 2 }}>
                <EventMarker type={event.type} withLine={!isLast} />
                <Box
                  sx={{
                    flexGrow: 1,
                    minWidth: 0,
                    pt: 0.75,
                    pb: isLast ? 0 : 3,
                    overflowWrap: 'anywhere',
                  }}
                >
                  <Stack
                    direction="row"
                    sx={{ flexWrap: 'wrap', alignItems: 'baseline', columnGap: 1 }}
                  >
                    <Typography component="span" sx={{ fontWeight: 600 }}>
                      {EVENT_TYPE_LABELS[event.type]}
                    </Typography>
                    <Typography component="span" variant="body2" sx={{ color: 'text.secondary' }}>
                      {formatDate(event.date)}
                    </Typography>
                    {owner.type === 'contact' && event.jobId !== null && (
                      <Link component={RouterLink} to={`/jobs/${event.jobId}`} variant="body2">
                        <bdi>{event.jobRole}</bdi>
                      </Link>
                    )}
                  </Stack>
                  {event.submitMethod && (
                    <Typography>
                      <SubmissionText submission={event} />
                    </Typography>
                  )}
                  {event.cvId !== null && (
                    <Typography>
                      קובץ: <CvLink id={event.cvId} name={event.cvName ?? ''} />
                    </Typography>
                  )}
                  {event.note && (
                    <Typography dir="auto" sx={{ color: 'text.secondary', whiteSpace: 'pre-line' }}>
                      {event.note}
                    </Typography>
                  )}
                </Box>
                <Box sx={{ alignSelf: 'flex-start' }}>
                  <RowActions
                    name={label}
                    onEdit={() => setDialog({ type: 'edit', event })}
                    onDelete={() => setDialog({ type: 'delete', event })}
                  />
                </Box>
              </Box>
            )
          })}
        </Paper>
      )}

      {adding && (
        <EventFormDialog
          ownerType={owner.type}
          event={null}
          submission={submission}
          recipient={recipient}
          readyCv={state.status === 'ready' ? getReadyCv(state.items) : null}
          withConnection={withConnection}
          likelyTypes={likelyTypes}
          openTaskCount={openTaskCount}
          onSave={async (input) => {
            await add(input)
            onChange?.()
          }}
          onClose={() => onAddingChange(false)}
        />
      )}
      {dialog?.type === 'edit' && (
        <EventFormDialog
          ownerType={dialog.event.jobId === null ? 'contact' : 'job'}
          event={dialog.event}
          submission={submission}
          recipient={recipient}
          onSave={async (input) => {
            await edit(dialog.event.id, input)
            onChange?.()
          }}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'delete' && (
        <DeleteDialog
          title="מחיקת עדכון"
          getErrorText={getErrorText}
          onDelete={async () => {
            await remove(dialog.event.id)
            onChange?.()
          }}
          onClose={closeDialog}
        >
          למחוק את העדכון "{EVENT_TYPE_LABELS[dialog.event.type]}" מתאריך{' '}
          {formatDate(dialog.event.date)}?
        </DeleteDialog>
      )}
    </Stack>
  )
}
