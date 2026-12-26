import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import type { Publication, PublicationStatus } from '../types/publications.types.ts'
import { getPublicationType, STATUS_LABELS, TYPE_LABELS } from '../utils/publicationLabels.ts'

const STATUS_COLORS: Record<PublicationStatus, 'warning' | 'primary' | 'default'> = {
  new: 'warning',
  in_progress: 'primary',
  closed: 'default',
  not_relevant: 'default',
}

// The publication's type and status
export function PublicationChips({ publication }: { publication: Publication }) {
  const type = getPublicationType(publication)
  return (
    <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
      {type && <Chip size="small" variant="outlined" label={TYPE_LABELS[type]} />}
      <Chip
        size="small"
        color={STATUS_COLORS[publication.status]}
        label={STATUS_LABELS[publication.status]}
      />
    </Stack>
  )
}
