import { useState } from 'react'
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Link from '@mui/material/Link'
import Stack from '@mui/material/Stack'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import { useNavigate, useParams } from 'react-router'
import { AddButton } from '../../../shared/components/AddButton.tsx'
import { DeleteDialog } from '../../../shared/components/DeleteDialog.tsx'
import { EmptyState } from '../../../shared/components/EmptyState.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { Page } from '../../../shared/components/Page.tsx'
import { useListParam } from '../../../shared/hooks/useListParam.ts'
import { JobBoardCard } from '../../publications/components/JobBoardCard.tsx'
import { PublicationCard } from '../../publications/components/PublicationCard.tsx'
import { PublicationFormDialog } from '../../publications/components/PublicationFormDialog.tsx'
import { PublicationJobDialog } from '../../publications/components/PublicationJobDialog.tsx'
import { PublicationTypeDialog } from '../../publications/components/PublicationTypeDialog.tsx'
import { usePublications } from '../../publications/hooks/usePublications.ts'
import type {
  Publication,
  PublicationStatus,
  PublicationType,
} from '../../publications/types/publications.types.ts'
import {
  PUBLICATION_TYPES,
  STATUS_LABELS,
  TYPE_LABELS,
} from '../../publications/utils/publicationLabels.ts'
import { usePlatforms } from '../hooks/usePlatforms.ts'
import { getDeleteErrorText, getErrorText } from '../utils/platformErrors.ts'
import { getPlatformJobs, getPlatformPublications } from '../utils/platformPublications.ts'
import { PlatformFormDialog } from './PlatformFormDialog.tsx'

const STATUSES = Object.keys(STATUS_LABELS) as PublicationStatus[]

export function PlatformPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const platforms = usePlatforms()
  const publications = usePublications()
  const [statusParam, setStatus] = useListParam('status')
  const status = STATUSES.find((item) => item === statusParam) ?? 'all'
  const [typeParam, setType] = useListParam('type')
  const type = PUBLICATION_TYPES.find((item) => item === typeParam) ?? 'all'
  const [dialog, setDialog] = useState<'type' | 'edit' | 'delete' | null>(null)
  const closeDialog = () => setDialog(null)
  // The type of the publication that is being added
  const [newType, setNewType] = useState<PublicationType | null>(null)
  const startAdding = (chosen: PublicationType) => {
    closeDialog()
    setNewType(chosen)
  }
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
      ? getPlatformPublications(publications.state.items, platform)
      : []
  const types = PUBLICATION_TYPES.filter((item) => all.some((other) => other.type === item))
  const ofType = all.filter(
    // A type that is no longer in the list filters nothing
    (item) => type === 'all' || !types.includes(type) || item.type === type,
  )
  const shown = ofType.filter((item) => status === 'all' || item.status === status)

  // Everything on a job board is a job, so there is no type to ask for
  const onlyJobs = platform?.type === 'job_board'
  const addButton = (
    <AddButton
      label={onlyJobs ? 'הוספת משרה' : 'הוספת פרסום'}
      onClick={() => (onlyJobs ? startAdding('job') : setDialog('type'))}
    />
  )

  return (
    <Page
      kind="platform"
      backTo="/platforms"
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
            aria-label={onlyJobs ? 'אילו משרות להציג' : 'אילו פרסומים להציג'}
            value={status}
            onChange={(_event, value: PublicationStatus | 'all') =>
              setStatus(value === 'all' ? '' : value)
            }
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

      {loaded && platform && all.length === 0 && (
        <EmptyState
          icon={<ArticleOutlinedIcon />}
          title={onlyJobs ? 'עוד אין כאן משרות' : 'עוד אין כאן פרסומים'}
          text={
            onlyJobs
              ? 'מצאת משרה באתר? שומרים אותה כאן עם הקישור להגשה, והיא תופיע גם במסך המשרות.'
              : 'שומרים כאן כל פוסט, מודעה או הודעה שמצאת, ומוסיפים להם משרות ואנשי קשר.'
          }
          action={addButton}
        />
      )}

      {all.length > 0 && (
        <>
          <Stack direction="row" sx={{ flexWrap: 'wrap', alignItems: 'center', gap: 2 }}>
            {types.length > 1 && (
              <ToggleButtonGroup
                exclusive
                size="small"
                aria-label="סוג הפרסום"
                value={type !== 'all' && types.includes(type) ? type : 'all'}
                // null when the chosen button is clicked again
                onChange={(_event, value: PublicationType | 'all' | null) =>
                  setType(value === null || value === 'all' ? '' : value)
                }
              >
                <ToggleButton value="all">כל הסוגים</ToggleButton>
                {types.map((item) => (
                  <ToggleButton key={item} value={item}>
                    {TYPE_LABELS[item]}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            )}
            <Box sx={{ marginInlineStart: 'auto' }}>{addButton}</Box>
          </Stack>
          {shown.length === 0 && (
            <EmptyState icon={<ArticleOutlinedIcon />} title={onlyJobs ? 'אין משרות כאלה' : 'אין פרסומים כאלה'} />
          )}
          {shown.map((publication) => {
            const [job, ...otherJobs] = platform ? getPlatformJobs(publication, platform) : []
            return onlyJobs && job && otherJobs.length === 0 ? (
              <JobBoardCard
                key={publication.id}
                publication={publication}
                job={job}
                foundElsewhere={publication.platformId !== platform?.id}
              />
            ) : (
              <PublicationCard
                key={publication.id}
                publication={publication}
                onAddJob={() => setJobSource(publication)}
              />
            )
          })}
        </>
      )}

      {dialog === 'type' && <PublicationTypeDialog onSelect={startAdding} onClose={closeDialog} />}
      {platform && newType && (
        <PublicationFormDialog
          publication={null}
          initialType={newType}
          platform={platform}
          findSaved={(url, text) =>
            all.find((item) => (url && item.url === url) || (text && item.text === text))
          }
          onSave={async (input) => {
            await publications.add(input)
            // So that the new publication is not filtered out
            setStatus('')
            setType('')
          }}
          onClose={() => setNewType(null)}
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
          למחוק את <bdi>{platform.name}</bdi>? יעדים שקשורים לפלטפורמה יימחקו איתה.
        </DeleteDialog>
      )}
    </Page>
  )
}
