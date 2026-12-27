import { useState } from 'react'
import CheckIcon from '@mui/icons-material/Check'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'

const CLAUDE_CONNECTORS_URL = 'https://claude.ai/customize/connectors'

// How to connect Claude. The address is this site's own.
export function AgentConnectionGuide() {
  const [copied, setCopied] = useState(false)
  const address = `${window.location.origin}/mcp`

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(address)
      setCopied(true)
    } catch (err) {
      // The address is on the page, and can be copied by hand
      console.error(err)
    }
  }

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
      <Typography variant="h2" sx={{ mb: 1.5 }}>
        איך מחברים את Claude
      </Typography>
      <Stack component="ol" spacing={1.5} sx={{ m: 0, paddingInlineStart: 2.5 }}>
        <li>
          פותחים את{' '}
          <Link href={CLAUDE_CONNECTORS_URL} target="_blank" rel="noreferrer">
            עמוד המחברים של Claude
          </Link>{' '}
          ובוחרים הוספת מחבר מותאם אישית (Add custom connector).
        </li>
        <li>
          מדביקים את הכתובת:
          <Stack
            direction="row"
            dir="ltr"
            sx={{
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
              mt: 0.5,
              paddingInlineStart: 1.5,
              borderRadius: 1,
              bgcolor: 'action.hover',
            }}
          >
            <Box component="code" sx={{ overflowWrap: 'anywhere' }}>
              {address}
            </Box>
            <Tooltip title={copied ? 'הועתק' : 'העתקה'}>
              <IconButton aria-label="העתקת הכתובת" onClick={() => void handleCopy()}>
                {copied ? <CheckIcon fontSize="small" /> : <ContentCopyIcon fontSize="small" />}
              </IconButton>
            </Tooltip>
          </Stack>
        </li>
        <li>לוחצים על Connect ומאשרים כאן את החיבור.</li>
        <li>שולחים ל-Claude תמונה או קישור של פרסום, ומבקשים לשמור.</li>
      </Stack>
      <Typography sx={{ color: 'text.secondary', mt: 2 }}>
        כדי ש-Claude יוכל גם להעלות לכאן קובץ קורות חיים בעצמו, במנוי בתשלום מוסיפים פעם אחת את{' '}
        <bdi>{window.location.hostname}</bdi> בהגדרות של Claude, תחת Capabilities ואז Allowed websites.
      </Typography>
    </Paper>
  )
}
