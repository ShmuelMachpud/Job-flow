import { useState } from 'react'
import CheckIcon from '@mui/icons-material/Check'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

const COPY_LABELS = { idle: 'העתקת ההודעה', copied: 'הועתקה', failed: 'ההעתקה נכשלה' }

// The message that the task is to send, ready to be copied
export function TaskMessage({ text }: { text: string }) {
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
    <Box sx={{ mt: 1.5, p: 1.5, borderRadius: 1, bgcolor: 'background.default' }}>
      <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary', mb: 0.5 }}>
        הודעה מוכנה לשליחה
      </Typography>
      <Typography dir="auto" sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>
        {text}
      </Typography>
      <Button
        size="small"
        startIcon={copyState === 'copied' ? <CheckIcon /> : <ContentCopyIcon />}
        onClick={() => void copy()}
        aria-live="polite"
        sx={{ mt: 0.5, marginInlineStart: -0.5 }}
      >
        {COPY_LABELS[copyState]}
      </Button>
    </Box>
  )
}
