import { useState } from 'react'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useNavigate, useParams } from 'react-router'
import { AddButton } from '../../../shared/components/AddButton.tsx'
import { DeleteDialog } from '../../../shared/components/DeleteDialog.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { LongText } from '../../../shared/components/LongText.tsx'
import { Page } from '../../../shared/components/Page.tsx'
import { formatDate } from '../../../shared/utils/date.ts'
import { createJob } from '../../jobs/api/jobs.api.ts'
import { JobFormDialog } from '../../jobs/components/JobFormDialog.tsx'
import { EMPTY_JOB_FORM } from '../../jobs/utils/jobForm.ts'
import { deletePublication } from '../api/publications.api.ts'
import { usePublication } from '../hooks/usePublication.ts'
import type { Publication } from '../types/publications.types.ts'
import { getErrorText } from '../utils/publicationErrors.ts'
import { getPublicationTitle } from '../utils/publicationLabels.ts'
import { PublicationChips } from './PublicationChips.tsx'
import { PublicationFormDialog } from './PublicationFormDialog.tsx'
import { PublicationLinks } from './PublicationLinks.tsx'

export function PublicationPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { state, retry, refresh, edit } = usePublication(id)
  const [dialog, setDialog] = useState<'edit' | 'job' | 'delete' | null>(null)
  const closeDialog = () => setDialog(null)
  const [marking, setMarking] = useState(false)
  const [markError, setMarkError] = useState<string | null>(null)

  const publication = state.status === 'ready' ? state.publication : null

  const toggleNotRelevant = async (current: Publication) => {
    setMarking(true)
    setMarkError(null)
    try {
      await edit(current.id, { ...current, notRelevant: !current.notRelevant })
    } catch (err) {
      console.error(err)
      setMarkError(getErrorText(err, 'השמירה נכשלה. אפשר לנסות שוב.'))
    }
    setMarking(false)
  }

  return (
    <Page
      back={
        publication
          ? { to: `/platforms/${publication.platformId}`, label: `חזרה ל-${publication.platformName}` }
          : { to: '/platforms', label: 'חזרה לפלטפורמות' }
      }
      title={publication && <bdi>{getPublicationTitle(publication)}</bdi>}
      subtitle={
        publication && (
          <>
            {publication.publishedDate && `פורסם ב-${formatDate(publication.publishedDate)}`}
            {publication.publishedDate && publication.url && ' · '}
            {publication.url && (
              <Link href={publication.url} target="_blank" rel="noopener noreferrer">
                לפרסום המקורי
              </Link>
            )}
            <Box sx={{ mt: 1.5 }}>
              <PublicationChips publication={publication} />
            </Box>
          </>
        )
      }
      actions={
        publication && (
          <>
            <Button
              variant="outlined"
              startIcon={<EditOutlinedIcon />}
              onClick={() => setDialog('edit')}
            >
              עריכה
            </Button>
            <Button
              color="inherit"
              startIcon={<DeleteOutlinedIcon />}
              onClick={() => setDialog('delete')}
            >
              מחיקה
            </Button>
          </>
        )
      }
    >
      {state.status === 'loading' && (
        <CircularProgress aria-label="טוען" sx={{ alignSelf: 'center' }} />
      )}

      {state.status === 'error' && (
        <LoadError
          text={getErrorText(state.error, 'לא הצלחנו לטעון את הפרסום.')}
          onRetry={retry}
        />
      )}

      {publication && (
        <>
          <Stack component="section" spacing={2}>
            <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h2">מה יצא ממנו</Typography>
              <AddButton label="משרה" onClick={() => setDialog('job')} />
            </Stack>
            {publication.jobs.length + publication.contacts.length > 0 ? (
              <Paper variant="outlined" sx={{ p: 2.5 }}>
                <PublicationLinks publication={publication} />
              </Paper>
            ) : (
              <Typography sx={{ color: 'text.secondary' }}>
                עוד אין כאן משרות או אנשי קשר. איש קשר מוסיפים דרך "עריכה".
              </Typography>
            )}
          </Stack>

          <LongText title="הטקסט המקורי" text={publication.text} />

          {markError && <Alert severity="error">{markError}</Alert>}
          <Button
            onClick={() => void toggleNotRelevant(publication)}
            disabled={marking}
            sx={{ alignSelf: 'flex-start' }}
          >
            {publication.notRelevant ? 'ביטול הסימון "לא רלוונטי"' : 'סימון כלא רלוונטי'}
          </Button>

          {dialog === 'edit' && (
            <PublicationFormDialog
              publication={publication}
              platform={{ id: publication.platformId, name: publication.platformName }}
              onSave={(input) => edit(publication.id, input)}
              onClose={closeDialog}
            />
          )}
          {dialog === 'job' && (
            <JobFormDialog
              title="משרה מהפרסום"
              initialValues={{
                ...EMPTY_JOB_FORM,
                publicationId: publication.id,
                contact:
                  publication.contacts.find(({ id }) => id === publication.contactId) ?? null,
              }}
              withStage
              onSave={async (input) => {
                await createJob(input)
                await refresh()
              }}
              onClose={closeDialog}
            />
          )}
          {dialog === 'delete' && (
            <DeleteDialog
              title="מחיקת פרסום"
              getErrorText={getErrorText}
              onDelete={async () => {
                await deletePublication(publication.id)
                await navigate(`/platforms/${publication.platformId}`, { replace: true })
              }}
              onClose={closeDialog}
            >
              למחוק את הפרסום של <bdi>{getPublicationTitle(publication)}</bdi>? אנשי הקשר יישארו.
            </DeleteDialog>
          )}
        </>
      )}
    </Page>
  )
}
