import { useState } from 'react'
import SmartToyOutlinedIcon from '@mui/icons-material/SmartToyOutlined'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Container from '@mui/material/Container'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useLocation } from 'react-router'
import { useAgentAuthorization } from '../hooks/useAgentAuthorization.ts'
import { getErrorText } from '../utils/agentAccessErrors.ts'

interface ConnectAgentPageProps {
  // The account that the agent will get access to
  userEmail: string
}

// An agent sends the user here to ask for access. The answer takes the user back to the agent.
export function ConnectAgentPage({ userEmail }: ConnectAgentPageProps) {
  const { search } = useLocation()
  const { state, answer } = useAgentAuthorization(search)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleAnswer = async (approved: boolean) => {
    setSending(true)
    setError(null)
    try {
      window.location.assign(await answer(approved))
    } catch (err) {
      console.error(err)
      setError(getErrorText(err, 'הפעולה נכשלה. אפשר לנסות שוב.'))
      setSending(false)
    }
  }

  return (
    <Container
      component="main"
      maxWidth="xs"
      sx={{ minHeight: '100dvh', display: 'grid', alignContent: 'center', py: 4 }}
    >
      {state.status === 'loading' && (
        <CircularProgress aria-label="טוען" sx={{ justifySelf: 'center' }} />
      )}

      {state.status === 'error' && (
        <Alert severity="error">
          {getErrorText(state.error, 'לא הצלחנו לטעון את בקשת החיבור. אפשר לרענן את העמוד.')}
        </Alert>
      )}

      {state.status === 'ready' && (
        <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 4 } }}>
          <Stack spacing={2.5}>
            <SmartToyOutlinedIcon sx={{ fontSize: 40, color: 'primary.main' }} />
            <Typography variant="h1" sx={{ overflowWrap: 'anywhere' }}>
              לחבר את <bdi>{state.authorization.clientName}</bdi>{' '}
              <Box component="span" sx={{ whiteSpace: 'nowrap' }}>
                ל-Job-flow?
              </Box>
            </Typography>
            <Box component="ul" sx={{ m: 0, paddingInlineStart: 2.5 }}>
              <li>
                יוכל לקרוא, להוסיף ולעדכן את כל מה ששמור בחשבון <bdi>{userEmail}</bdi>
              </li>
              <li>לא יוכל למחוק, ולא לשלוח קורות חיים או הודעות</li>
              <li>אפשר לנתק אותו בכל זמן, במסך הסוכנים המחוברים</li>
            </Box>
            <Alert severity={state.authorization.onThisComputer ? 'warning' : 'info'}>
              {state.authorization.onThisComputer ? (
                'האישור יישלח לתוכנה שפועלת במחשב הזה. כדאי לאשר רק אם התחלת עכשיו את החיבור בעצמך.'
              ) : (
                <>
                  האישור יישלח אל <bdi>{state.authorization.redirectHost}</bdi>. כדאי לאשר רק אם התחלת
                  עכשיו את החיבור בעצמך.
                </>
              )}
            </Alert>
            {error && <Alert severity="error">{error}</Alert>}
            <Stack direction="row" spacing={1}>
              <Button variant="contained" disabled={sending} onClick={() => void handleAnswer(true)}>
                אישור וחיבור
              </Button>
              <Button disabled={sending} onClick={() => void handleAnswer(false)}>
                ביטול
              </Button>
            </Stack>
          </Stack>
        </Paper>
      )}
    </Container>
  )
}
