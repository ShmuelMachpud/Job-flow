import { useState } from 'react'
import CheckIcon from '@mui/icons-material/Check'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

const COPY_LABELS = { idle: 'העתקת ההודעה', copied: 'הועתקה', failed: 'ההעתקה נכשלה' }

// The message that the task is to send, ready to be copied
export function TaskMessage({ text }: { text: string }) {
  const [shown, setShown] = useState(false)
  const [copyState, setCopyState] = useState<keyof typeof COPY_LABELS>('idle')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopyState('copied')
    } catch (err) {
      console.error(err)
      setCopyState('failed')
    }
  }

  return (
    <Box sx={{ mt: 1 }}>
      <Stack direction="row" sx={{ flexWrap: 'wrap', columnGap: 1, marginInlineStart: -0.5 }}>
        <Button
          size="small"
          startIcon={copyState === 'copied' ? <CheckIcon /> : <ContentCopyIcon />}
          onClick={() => void copy()}
          aria-live="polite"
        >
          {COPY_LABELS[copyState]}
        </Button>
        <Button
          size="small"
          onClick={() => setShown(!shown)}
          aria-expanded={shown}
          aria-label={shown ? 'הסתרת ההודעה' : 'הצגת ההודעה'}
        >
          {shown ? 'הסתרה' : 'הצגה'}
        </Button>
      </Stack>
      {shown && (
        <Typography
          dir="auto"
          sx={{
            mt: 0.5,
            p: 1.5,
            borderRadius: 1,
            bgcolor: 'background.default',
            whiteSpace: 'pre-line',
            overflowWrap: 'anywhere',
          }}
        >
          {text}
        </Typography>
      )}
    </Box>
  )
}
