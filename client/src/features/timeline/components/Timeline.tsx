import { useState } from 'react'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Link from '@mui/material/Link'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Link as RouterLink } from 'react-router'
import { DeleteDialog } from '../../../shared/components/DeleteDialog.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { formatDate } from '../../../shared/utils/date.ts'
import { useTimeline } from '../hooks/useTimeline.ts'
import type { TimelineEvent, TimelineOwner } from '../types/timeline.types.ts'
import { EVENT_TYPE_LABELS } from '../utils/eventLabels.ts'
import { getErrorText } from '../utils/timelineErrors.ts'
import { EventFormDialog } from './EventFormDialog.tsx'

type OpenDialog =
  | { type: 'add' }
  | { type: 'edit'; event: TimelineEvent }
  | { type: 'delete'; event: TimelineEvent }

interface TimelineProps {
  owner: TimelineOwner
  title: string
  addLabel: string
  emptyText: string
  // Runs after an event is added, edited or deleted
  onChange?: () => void
}

export function Timeline({ owner, title, addLabel, emptyText, onChange }: TimelineProps) {
  const { state, retry, add, edit, remove } = useTimeline(owner)
  const [dialog, setDialog] = useState<OpenDialog | null>(null)
  const closeDialog = () => setDialog(null)

  return (
    <Stack component="section" spacing={2}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" component="h2">
          {title}
        </Typography>
        {state.status === 'ready' && (
          <Button variant="contained" onClick={() => setDialog({ type: 'add' })}>
            {addLabel}
          </Button>
        )}
      </Stack>

      {state.status === 'loading' && (
        <CircularProgress aria-label="טוען" sx={{ alignSelf: 'center' }} />
      )}

      {state.status === 'error' && (
        <LoadError
          text={getErrorText(state.error, 'לא הצלחנו לטעון את ההיסטוריה.')}
          onRetry={retry}
        />
      )}

      {state.status === 'ready' && state.items.length === 0 && (
        <Typography sx={{ color: 'text.secondary' }}>
          {emptyText}
        </Typography>
      )}

      {state.status === 'ready' && state.items.length > 0 && (
        <Paper variant="outlined">
          <List disablePadding>
            {state.items.map((event, index) => {
              const label = `${EVENT_TYPE_LABELS[event.type]}, ${formatDate(event.date)}`
              return (
                <ListItem key={event.id} divider={index < state.items.length - 1}>
                  <ListItemText
                    primary={
                      <>
                        {EVENT_TYPE_LABELS[event.type]}
                        <Typography
                          component="span"
                          variant="body2"
                          sx={{ color: 'text.secondary', marginInlineStart: 1 }}
                        >
                          {formatDate(event.date)}
                        </Typography>
                        {owner.type === 'contact' && event.jobId !== null && (
                          <Typography
                            component="span"
                            variant="body2"
                            sx={{ marginInlineStart: 1 }}
                          >
                            <Link component={RouterLink} to={`/jobs/${event.jobId}`}>
                              <bdi>{event.jobRole}</bdi>
                            </Link>
                          </Typography>
                        )}
                      </>
                    }
                    secondary={event.note}
                    slotProps={{ secondary: { dir: 'auto', sx: { whiteSpace: 'pre-line' } } }}
                    sx={{ minWidth: 0, overflowWrap: 'anywhere' }}
                  />
                  <Button
                    size="small"
                    aria-label={`עריכת ${label}`}
                    onClick={() => setDialog({ type: 'edit', event })}
                  >
                    עריכה
                  </Button>
                  <Button
                    size="small"
                    color="error"
                    aria-label={`מחיקת ${label}`}
                    onClick={() => setDialog({ type: 'delete', event })}
                  >
                    מחיקה
                  </Button>
                </ListItem>
              )
            })}
          </List>
        </Paper>
      )}

      {dialog?.type === 'add' && (
        <EventFormDialog
          ownerType={owner.type}
          event={null}
          onSave={async (input) => {
            await add(input)
            onChange?.()
          }}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'edit' && (
        <EventFormDialog
          ownerType={dialog.event.jobId === null ? 'contact' : 'job'}
          event={dialog.event}
          onSave={async (input) => {
            await edit(dialog.event.id, input)
            onChange?.()
          }}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'delete' && (
        <DeleteDialog
          title="מחיקת רישום"
          getErrorText={getErrorText}
          onDelete={async () => {
            await remove(dialog.event.id)
            onChange?.()
          }}
          onClose={closeDialog}
        >
          למחוק את הרישום "{EVENT_TYPE_LABELS[dialog.event.type]}" מתאריך{' '}
          {formatDate(dialog.event.date)}?
        </DeleteDialog>
      )}
    </Stack>
  )
}
