import Box from '@mui/material/Box'
import { JOB_STAGE_LABELS } from '../../timeline/utils/eventLabels.ts'
import type { Job } from '../types/jobs.types.ts'
import { ROUTE_STAGES } from '../utils/jobStatus.ts'

interface StageRouteProps {
  job: Job
  // Names the stations, and takes the whole width
  labeled?: boolean
}

// Where an active job is on the way to an offer, as stations on a line.
// StageChip has the same information as text, so screen readers skip this.
export function StageRoute({ job, labeled = false }: StageRouteProps) {
  const current = ROUTE_STAGES.findIndex((stage) => stage === job.stage)
  const stationSize = labeled ? 16 : 8
  const aheadColor = 'color-mix(in srgb, currentColor 22%, transparent)'
  const aheadStationColor = 'color-mix(in srgb, currentColor 40%, transparent)'

  const getStationColor = (index: number) => {
    if (index === current) return 'warning.main'
    return index < current ? 'primary.main' : aheadStationColor
  }
  // On the way, but never recorded: only a ring
  const isSkipped = (index: number) => index < current && !job.stages.includes(ROUTE_STAGES[index]!)

  return (
    <Box aria-hidden sx={{ display: 'flex', width: labeled ? '100%' : 132, flexShrink: 0 }}>
      {ROUTE_STAGES.map((stage, index) => {
        const reached = index <= current
        const size = index === current ? stationSize + 4 : stationSize
        return (
          <Box key={stage} sx={{ flex: 1, minWidth: 0, position: 'relative' }}>
            {index > 0 && (
              // The line from the station before this one
              <Box
                sx={{
                  position: 'absolute',
                  insetInlineStart: '-50%',
                  width: '100%',
                  top: 10 - (labeled ? 2 : 1),
                  height: labeled ? 4 : 2,
                  bgcolor: reached ? 'primary.main' : aheadColor,
                }}
              />
            )}
            <Box
              sx={{
                position: 'relative',
                zIndex: 1,
                height: 20,
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <Box
                sx={{
                  width: size,
                  height: size,
                  borderRadius: '50%',
                  ...(isSkipped(index)
                    ? {
                        border: labeled ? '3px solid' : '2px solid',
                        borderColor: 'primary.main',
                        bgcolor: 'background.paper',
                      }
                    : { bgcolor: getStationColor(index) }),
                }}
              />
            </Box>
            {labeled && (
              <Box
                sx={{
                  mt: 0.75,
                  px: 0.25,
                  textAlign: 'center',
                  fontSize: { xs: '0.75rem', sm: '0.875rem' },
                  lineHeight: 1.25,
                  fontWeight: index === current ? 700 : 400,
                  color: index === current ? 'text.primary' : 'text.secondary',
                }}
              >
                {JOB_STAGE_LABELS[stage]}
              </Box>
            )}
          </Box>
        )
      })}
    </Box>
  )
}
