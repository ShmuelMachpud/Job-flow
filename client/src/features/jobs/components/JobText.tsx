import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

// A long text of the job, with its line breaks. Shows nothing when there is no text.
export function JobText({ title, text }: { title: string; text: string | null }) {
  if (text === null) return null
  return (
    <Stack component="section" spacing={1}>
      <Typography variant="h6" component="h2">
        {title}
      </Typography>
      <Typography dir="auto" sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>
        {text}
      </Typography>
    </Stack>
  )
}
