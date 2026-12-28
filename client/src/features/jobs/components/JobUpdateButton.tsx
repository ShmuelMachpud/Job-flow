import Button from '@mui/material/Button'
import type { Job } from '../types/jobs.types.ts'

interface JobUpdateButtonProps {
  job: Job
  onUpdate: (job: Job) => void
}

// Records what happened with a job, from its row
export function JobUpdateButton({ job, onUpdate }: JobUpdateButtonProps) {
  return (
    <Button
      size="small"
      variant="outlined"
      aria-label={`עדכון: ${job.role}`}
      onClick={() => onUpdate(job)}
    >
      עדכון
    </Button>
  )
}
