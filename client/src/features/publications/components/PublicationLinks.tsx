import type { ReactNode } from 'react'
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined'
import WorkOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Link as RouterLink } from 'react-router'
import { formatDate } from '../../../shared/utils/date.ts'
import { StageChip } from '../../jobs/components/StageChip.tsx'
import { NOT_APPLIED_LABEL } from '../../jobs/utils/jobLabels.ts'
import { EVENT_TYPE_LABELS } from '../../timeline/utils/eventLabels.ts'
import type { Publication } from '../types/publications.types.ts'

// What came out of the publication: its jobs and contacts, and where each one stands
export function PublicationLinks({ publication: { jobs, contacts } }: { publication: Publication }) {
  return (
    <Stack component="ul" sx={{ m: 0, p: 0, gap: 1, listStyle: 'none' }}>
      {jobs.map((job) => (
        <LinkRow
          key={`job-${job.id}`}
          icon={<WorkOutlinedIcon fontSize="small" />}
          to={`/jobs/${job.id}`}
          name={job.role}
          state={<StageChip job={job} />}
        />
      ))}
      {contacts.map(({ id, name, lastEvent }) => (
        <LinkRow
          key={`contact-${id}`}
          icon={<PersonOutlinedIcon fontSize="small" />}
          to={`/contacts/${id}`}
          name={name}
          state={
            <Typography component="span" variant="body2" sx={{ color: 'text.secondary' }}>
              {lastEvent
                ? `${EVENT_TYPE_LABELS[lastEvent.type]}, ${formatDate(lastEvent.date)}`
                : NOT_APPLIED_LABEL}
            </Typography>
          }
        />
      ))}
    </Stack>
  )
}

interface LinkRowProps {
  icon: ReactNode
  to: string
  name: string
  state: ReactNode
}

function LinkRow({ icon, to, name, state }: LinkRowProps) {
  return (
    <Box component="li" sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
      <Box aria-hidden sx={{ display: 'flex', color: 'text.secondary', pt: 0.25 }}>
        {icon}
      </Box>
      <Box
        sx={{
          flexGrow: 1,
          minWidth: 0,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          columnGap: 2,
          rowGap: 0.5,
        }}
      >
        <Link component={RouterLink} to={to} sx={{ fontWeight: 500, overflowWrap: 'anywhere' }}>
          <bdi>{name}</bdi>
        </Link>
        {state}
      </Box>
    </Box>
  )
}
