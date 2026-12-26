import AddIcon from '@mui/icons-material/Add'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Link as RouterLink } from 'react-router'
import { Monogram } from '../../../shared/components/Monogram.tsx'
import { formatDate } from '../../../shared/utils/date.ts'
import type { Publication } from '../types/publications.types.ts'
import { getPublicationTitle } from '../utils/publicationLabels.ts'
import { PublicationChips } from './PublicationChips.tsx'
import { PublicationLinks } from './PublicationLinks.tsx'

interface PublicationCardProps {
  publication: Publication
  // Offers to add a job when there is none, unless the publication is something else
  onAddJob?: () => void
}

export function PublicationCard({ publication, onAddJob }: PublicationCardProps) {
  const { id, type, text, publishedDate, jobs, contacts } = publication
  const title = getPublicationTitle(publication)

  return (
    <Paper variant="outlined" component="article" sx={{ p: 2.5 }}>
      <Stack direction="row" sx={{ flexWrap: 'wrap', alignItems: 'center', gap: 2 }}>
        <Monogram name={title} />
        <Box sx={{ flex: '1 1 160px', minWidth: 0, overflowWrap: 'anywhere' }}>
          <Link
            component={RouterLink}
            to={`/publications/${id}`}
            color="textPrimary"
            underline="hover"
            sx={{ fontWeight: 700 }}
          >
            <bdi>{title}</bdi>
          </Link>
          {publishedDate && (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {formatDate(publishedDate)}
            </Typography>
          )}
        </Box>
        <PublicationChips publication={publication} />
      </Stack>
      {text && (
        <Typography
          dir="auto"
          sx={{
            mt: 1.5,
            color: 'text.secondary',
            overflowWrap: 'anywhere',
            display: '-webkit-box',
            WebkitBoxOrient: 'vertical',
            WebkitLineClamp: 2,
            overflow: 'hidden',
          }}
        >
          {text}
        </Typography>
      )}
      {jobs.length + contacts.length > 0 && (
        <>
          <Divider sx={{ my: 2 }} />
          <PublicationLinks publication={publication} />
        </>
      )}
      {onAddJob && jobs.length === 0 && type !== 'other' && !publication.notRelevant && (
        <Button variant="outlined" startIcon={<AddIcon />} onClick={onAddJob} sx={{ mt: 2 }}>
          הוספת משרה
        </Button>
      )}
    </Paper>
  )
}
