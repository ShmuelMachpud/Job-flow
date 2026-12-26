import { useState } from 'react'
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Link from '@mui/material/Link'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import { useNavigate, useParams } from 'react-router'
import { DeleteDialog } from '../../../shared/components/DeleteDialog.tsx'
import { EmptyState } from '../../../shared/components/EmptyState.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { Page } from '../../../shared/components/Page.tsx'
import { createJob } from '../../jobs/api/jobs.api.ts'
import { EMPTY_JOB_FORM, toJobInput } from '../../jobs/utils/jobForm.ts'
import { PublicationCard } from '../../publications/components/PublicationCard.tsx'
import { PublicationFormDialog } from '../../publications/components/PublicationFormDialog.tsx'
import { PublicationJobDialog } from '../../publications/components/PublicationJobDialog.tsx'
import { QuickAddPublication } from '../../publications/components/QuickAddPublication.tsx'
import { usePublications } from '../../publications/hooks/usePublications.ts'
import type { Publication, PublicationStatus, PublicationType } from '../../publications/types/publications.types.ts'
import {
  getPublicationType,
  STATUS_LABELS,
  TYPE_LABELS,
} from '../../publications/utils/publicationLabels.ts'
import { toPublisherInput } from '../../publications/utils/publisher.ts'
import type { QuickAddInput } from '../../publications/utils/quickAdd.ts'
import { usePlatforms } from '../hooks/usePlatforms.ts'
import { getDeleteErrorText, getErrorText } from '../utils/platformErrors.ts'
import { PlatformFormDialog } from './PlatformFormDialog.tsx'

const STATUSES = Object.keys(STATUS_LABELS) as PublicationStatus[]
const TYPES = Object.keys(TYPE_LABELS) as PublicationType[]

export function PlatformPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const platforms = usePlatforms()
  const publications = usePublications()
  const [status, setStatus] = useState<PublicationStatus | 'all'>('all')
  const [type, setType] = useState<PublicationType | 'all'>('all')
  const [dialog, setDialog] = useState<'add' | 'edit' | 'delete' | null>(null)
  const closeDialog = () => setDialog(null)
  // The publication to add a job from
  const [jobSource, setJobSource] = useState<Publication | null>(null)

  const states = [platforms.state, publications.state]
  const failed = states.find((state) => state.status === 'error')
  const loaded = states.every((state) => state.status === 'ready')

  const platform =
    platforms.state.status === 'ready'
      ? platforms.state.items.find((item) => String(item.id) === id)
      : undefined
  const all =
    publications.state.status === 'ready' && platform
      ? publications.state.items.filter(({ platformId }) => platformId === platform.id)
      : []
  // The type matters only when there is more than one
  const hasBothTypes = TYPES.every((item) => all.some((other) => getPublicationType(other) === item))
  const ofType = all.filter(
    (item) => !hasBothTypes || type === 'all' || getPublicationType(item) === type,
  )
  const shown = ofType.filter((item) => status === 'all' || item.status === status)

  const findSaved = ({ url, text }: QuickAddInput) =>
    all.find((item) => (url && item.url === url) || (text && item.text === text))

  const quickAdd = async (input: QuickAddInput, platformId: number) => {
    const { url, text, publisher, role } = input
    const contactId = publisher?.id ?? null
    const saved = findSaved(input)
    if (saved && role !== null) {
      await createJob({
        ...toJobInput(EMPTY_JOB_FORM),
        role,
        publicationId: saved.id,
        contactId: contactId ?? saved.contactId,
        firstEvent: null,
      })
      await publications.refresh()
    } else {
      await publications.add({
        platformId,
        url,
        text,
        ...toPublisherInput(publisher),
        publishedDate: null,
        contactId,
        notRelevant: false,
        jobRole: role,
      })
    }
    // So that the new publication is not filtered out
    setStatus('all')
    setType('all')
  }

  return (
    <Page
      back={{ to: '/platforms', label: 'חזרה לפלטפורמות' }}
      title={platform && <bdi>{platform.name}</bdi>}
      subtitle={
        platform?.url && (
          <Link href={platform.url} target="_blank" rel="noopener noreferrer">
            כניסה לאתר
          </Link>
        )
      }
      actions={
        platform && (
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
      headerFooter={
        all.length > 0 && (
          <Tabs
            aria-label="אילו פרסומים להציג"
            value={status}
            onChange={(_event, value: PublicationStatus | 'all') => setStatus(value)}
            variant="scrollable"
            allowScrollButtonsMobile
          >
            <Tab value="all" label={`הכול (${ofType.length})`} />
            {STATUSES.map((item) => (
              <Tab
                key={item}
                value={item}
                label={`${STATUS_LABELS[item]} (${ofType.filter((other) => other.status === item).length})`}
              />
            ))}
          </Tabs>
        )
      }
    >
      {!failed && !loaded && <CircularProgress aria-label="טוען" sx={{ alignSelf: 'center' }} />}

      {failed && (
        <LoadError
          text={getErrorText(failed.error, 'לא הצלחנו לטעון את הפרסומים.')}
          onRetry={async () => {
            await Promise.all([platforms.retry(), publications.retry()])
          }}
        />
      )}

      {loaded && !platform && <Alert severity="error">הפלטפורמה לא קיימת.</Alert>}

      {loaded && platform && (
        <QuickAddPublication
          isSaved={(input) => findSaved(input) !== undefined}
          onSave={(input) => quickAdd(input, platform.id)}
          onOpenFullForm={() => setDialog('add')}
        />
      )}

      {loaded && platform && all.length === 0 && (
        <EmptyState
          icon={<ArticleOutlinedIcon />}
          title="עוד אין כאן פרסומים"
          text="שומרים כאן כל פוסט, מודעה או הודעה שמצאת, ומוסיפים להם משרות ואנשי קשר."
        />
      )}

      {all.length > 0 && (
        <>
          {hasBothTypes && (
            <ToggleButtonGroup
              exclusive
              size="small"
              aria-label="סוג הפרסום"
              value={type}
              // null when the chosen button is clicked again
              onChange={(_event, value: PublicationType | 'all' | null) => setType(value ?? 'all')}
            >
              <ToggleButton value="all">כל הסוגים</ToggleButton>
              {TYPES.map((item) => (
                <ToggleButton key={item} value={item}>
                  {TYPE_LABELS[item]}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          )}
          {shown.length === 0 && (
            <EmptyState icon={<ArticleOutlinedIcon />} title="אין פרסומים כאלה" />
          )}
          {shown.map((publication) => (
            <PublicationCard
              key={publication.id}
              publication={publication}
              onAddJob={() => setJobSource(publication)}
            />
          ))}
        </>
      )}

      {platform && dialog === 'add' && (
        <PublicationFormDialog
          publication={null}
          platform={platform}
          onSave={async (input) => {
            const publication = await publications.add(input)
            await navigate(`/publications/${publication.id}`)
          }}
          onClose={closeDialog}
        />
      )}
      {jobSource && (
        <PublicationJobDialog
          publication={jobSource}
          onSaved={publications.refresh}
          onClose={() => setJobSource(null)}
        />
      )}
      {platform && dialog === 'edit' && (
        <PlatformFormDialog
          platform={platform}
          onSave={(input) => platforms.edit(platform.id, input)}
          onClose={closeDialog}
        />
      )}
      {platform && dialog === 'delete' && (
        <DeleteDialog
          title="מחיקת פלטפורמה"
          getErrorText={getDeleteErrorText}
          onDelete={async () => {
            await platforms.remove(platform.id)
            await navigate('/platforms', { replace: true })
          }}
          onClose={closeDialog}
        >
          למחוק את <bdi>{platform.name}</bdi>?
        </DeleteDialog>
      )}
    </Page>
  )
}
