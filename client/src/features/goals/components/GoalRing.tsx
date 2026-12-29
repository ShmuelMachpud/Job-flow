import CheckIcon from '@mui/icons-material/Check'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'

const SIZE = 104

interface GoalRingProps {
  done: number
  target: number
  percent: number
  label: string
}

export function GoalRing({ done, target, percent, label }: GoalRingProps) {
  return (
    <Box sx={{ position: 'relative', width: SIZE, height: SIZE, flexShrink: 0 }}>
      <CircularProgress
        aria-hidden
        variant="determinate"
        value={100}
        size={SIZE}
        thickness={4}
        sx={{ position: 'absolute', opacity: 0.14 }}
      />
      <CircularProgress
        variant="determinate"
        value={percent}
        size={SIZE}
        thickness={4}
        aria-label={label}
        sx={{
          position: 'absolute',
          // An empty ring would show the round end as a dot
          '& circle': { strokeLinecap: percent > 0 ? 'round' : 'butt' },
        }}
      />
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Typography component="span" sx={{ fontSize: '2rem', fontWeight: 700, lineHeight: 1 }}>
          {done}
        </Typography>
        {percent >= 100 ? (
          <CheckIcon color="primary" fontSize="small" />
        ) : (
          <Typography component="span" variant="body2" sx={{ color: 'text.secondary' }}>
            מתוך {target}
          </Typography>
        )}
      </Box>
    </Box>
  )
}
