import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Link as RouterLink } from 'react-router'
import { Monogram } from '../../../shared/components/Monogram.tsx'
import { formatDate } from '../../../shared/utils/date.ts'
import { StageChip } from '../../jobs/components/StageChip.tsx'
import type { Publication, PublicationJob } from '../types/publications.types.ts'

interface JobBoardCardProps {
  publication: Publication
  job: PublicationJob
  // The job was found on another platform, and is only applied for on this board
  foundElsewhere: boolean
}

// A publication on a job board is one job, so its card is the job's and opens the job's own page
export function JobBoardCard({ publication, job, foundElsewhere }: JobBoardCardProps) {
  const { platformName, publishedDate } = publication
  const url = foundElsewhere ? job.applyUrl : publication.url
  return (
    <Paper variant="outlined" component="article" sx={{ p: 2.5 }}>
      <Stack direction="row" sx={{ flexWrap: 'wrap', alignItems: 'center', gap: 2 }}>
        <Monogram name={job.companyName ?? job.role} />
        <Box sx={{ flex: '1 1 160px', minWidth: 0, overflowWrap: 'anywhere' }}>
          <Link
            component={RouterLink}
            to={`/jobs/${job.id}`}
            color="textPrimary"
            underline="hover"
            sx={{ fontWeight: 700 }}
          >
            <bdi>{job.role}</bdi>
          </Link>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            <bdi>{job.companyName ?? 'מקום עבודה לא ידוע'}</bdi>
            {publishedDate && ` · פורסם ב-${formatDate(publishedDate)}`}
            {foundElsewhere && (
              <>
                {' · דרך '}
                <bdi>{platformName}</bdi>
              </>
            )}
          </Typography>
          {url && (
            <Link href={url} target="_blank" rel="noopener noreferrer" variant="body2">
              למודעה באתר
            </Link>
          )}
        </Box>
        <StageChip job={job} />
      </Stack>
    </Paper>
  )
}
