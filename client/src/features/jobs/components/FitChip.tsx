import Chip from '@mui/material/Chip'
import type { JobFit } from '../types/jobs.types.ts'
import { FIT_LABELS } from '../utils/jobLabels.ts'

export function FitChip({ fit }: { fit: JobFit }) {
  return <Chip size="small" variant="outlined" color={fit === 'good' ? 'success' : 'default'} label={FIT_LABELS[fit]} />
}
