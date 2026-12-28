import { useState } from 'react'
import CheckIcon from '@mui/icons-material/Check'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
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
    <>
      <Stack direction="row" sx={{ columnGap: 1, marginInlineStart: -0.5 }}>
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
            // Below everything else in the task's line
            flexBasis: '100%',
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
    </>
  )
}
