import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'

// A long text of the job, with its line breaks. Shows nothing when there is no text.
export function JobText({ title, text }: { title: string; text: string | null }) {
  if (text === null) return null
  return (
    <Paper variant="outlined" component="section" sx={{ p: 2.5 }}>
      <Typography variant="h2" sx={{ mb: 1 }}>
        {title}
      </Typography>
      <Typography dir="auto" sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>
        {text}
      </Typography>
    </Paper>
  )
}
