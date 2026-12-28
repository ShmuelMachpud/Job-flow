import { useState } from 'react'
import TravelExploreIcon from '@mui/icons-material/TravelExplore'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'
import { Link } from 'react-router'
import { AddButton } from '../../../shared/components/AddButton.tsx'
import { EmptyState } from '../../../shared/components/EmptyState.tsx'
import { LoadError } from '../../../shared/components/LoadError.tsx'
import { Monogram } from '../../../shared/components/Monogram.tsx'
import { Page } from '../../../shared/components/Page.tsx'
import { usePublications } from '../../publications/hooks/usePublications.ts'
import type { Publication } from '../../publications/types/publications.types.ts'
import { getCountText } from '../../publications/utils/publicationLabels.ts'
import { usePlatforms } from '../hooks/usePlatforms.ts'
import type { Platform } from '../types/platforms.types.ts'
import { getErrorText } from '../utils/platformErrors.ts'
import { getPlatformPublications } from '../utils/platformPublications.ts'
import { PlatformFormDialog } from './PlatformFormDialog.tsx'

export function PlatformsPage() {
  const platforms = usePlatforms()
  const publications = usePublications()
  const [adding, setAdding] = useState(false)

  const states = [platforms.state, publications.state]
  const failed = states.find((state) => state.status === 'error')
  const loading = !failed && states.some((state) => state.status === 'loading')

  const addButton = <AddButton label="פלטפורמה חדשה" onClick={() => setAdding(true)} />

  return (
    <Page
      kind="platform"
      title="פלטפורמות"
      subtitle="המקומות שבהם מחפשים משרות ומגייסים"
      subtitleOnPhone={false}
      actions={platforms.state.status === 'ready' && platforms.state.items.length > 0 && addButton}
    >
      {loading && <CircularProgress aria-label="טוען" sx={{ alignSelf: 'center' }} />}

      {failed && (
        <LoadError
          text={getErrorText(failed.error, 'לא הצלחנו לטעון את הפלטפורמות.')}
          onRetry={async () => {
            await Promise.all([platforms.retry(), publications.retry()])
          }}
        />
      )}

      {platforms.state.status === 'ready' && platforms.state.items.length === 0 && (
        <EmptyState
          icon={<TravelExploreIcon />}
          title="עוד לא הוספת פלטפורמות"
          text="למשל LinkedIn, לוח דרושים או קבוצה."
          action={addButton}
        />
      )}

      {platforms.state.status === 'ready' && publications.state.status === 'ready' && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(240px, 100%), 1fr))',
            gap: 2,
          }}
        >
          {platforms.state.items.map((platform) => (
            <PlatformCard
              key={platform.id}
              platform={platform}
              publications={publications.state.status === 'ready' ? publications.state.items : []}
            />
          ))}
        </Box>
      )}

      {adding && (
        <PlatformFormDialog
          platform={null}
          onSave={platforms.add}
          onClose={() => setAdding(false)}
        />
      )}
    </Page>
  )
}

interface PlatformCardProps {
  platform: Platform
  // Of all the platforms
  publications: Publication[]
}

function PlatformCard({ platform, publications }: PlatformCardProps) {
  const own = getPlatformPublications(publications, platform)
  const newCount = own.filter(({ status }) => status === 'new').length

  return (
    <Card variant="outlined">
      <CardActionArea
        component={Link}
        to={`/platforms/${platform.id}`}
        sx={{ height: '100%', p: 2.5, display: 'flex', alignItems: 'flex-start', gap: 2 }}
      >
        <Monogram name={platform.name} />
        <Box sx={{ flexGrow: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
          <Typography variant="h2">
            <bdi>{platform.name}</bdi>
          </Typography>
          <Typography sx={{ color: 'text.secondary' }}>
            {getCountText(own.length, platform.type === 'job_board')}
          </Typography>
          {newCount > 0 && (
            <Chip
              size="small"
              color="warning"
              label={newCount === 1 ? 'אחד מחכה לטיפול' : `${newCount} מחכים לטיפול`}
              sx={{ mt: 1.5 }}
            />
          )}
        </Box>
      </CardActionArea>
    </Card>
  )
}
