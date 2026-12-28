import Alert from '@mui/material/Alert'
import Link from '@mui/material/Link'
import { Link as RouterLink } from 'react-router'
import type { SavedJobMatch } from '../utils/savedJob.ts'

export function SavedJobAlert({ match: { job, sameLink } }: { match: SavedJobMatch }) {
  const link = (
    <Link component={RouterLink} to={`/jobs/${job.id}`}>
      <bdi>{job.role}</bdi>
      {job.companyName && (
        <>
          {' · '}
          <bdi>{job.companyName}</bdi>
        </>
      )}
    </Link>
  )
  const source = job.platformName && (
    <>
      {' '}
      (<bdi>{job.platformName}</bdi>)
    </>
  )
  return sameLink ? (
    <Alert severity="info">
      המשרה הזו כבר שמורה: {link}
      {source}.
    </Alert>
  ) : (
    <Alert severity="warning">
      כבר שמורה משרה דומה: {link}
      {source}. אם זו משרה אחרת, אפשר ללחוץ שוב על שמירה.
    </Alert>
  )
}
