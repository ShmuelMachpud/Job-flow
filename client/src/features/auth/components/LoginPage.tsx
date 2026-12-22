import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google'

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

interface LoginPageProps {
  onSignIn: (credential: string) => Promise<void>
}

export function LoginPage({ onSignIn }: LoginPageProps) {
  const [failed, setFailed] = useState(false)

  const handleCredential = async (credential: string | undefined) => {
    setFailed(false)
    try {
      if (!credential) throw new Error('Google returned no credential')
      await onSignIn(credential)
    } catch (err) {
      console.error(err)
      setFailed(true)
    }
  }

  return (
    <Box component="main" sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 2 }}>
      <Paper variant="outlined" sx={{ p: 4, width: '100%', maxWidth: 400 }}>
        <Stack spacing={3} sx={{ alignItems: 'center', textAlign: 'center' }}>
          <div>
            <Typography variant="h4" component="h1" gutterBottom>
              Job-flow
            </Typography>
            <Typography sx={{ color: 'text.secondary' }}>
              התחברות לניהול חיפוש העבודה
            </Typography>
          </div>
          {googleClientId ? (
            <GoogleOAuthProvider clientId={googleClientId} locale="he">
              <GoogleLogin
                onSuccess={({ credential }) => void handleCredential(credential)}
                onError={() => setFailed(true)}
              />
            </GoogleOAuthProvider>
          ) : (
            <Alert severity="warning">
              ההתחברות עם Google עוד לא הוגדרה. חסר VITE_GOOGLE_CLIENT_ID בקובץ client/.env
            </Alert>
          )}
          {failed && <Alert severity="error">ההתחברות נכשלה. אפשר לנסות שוב.</Alert>}
        </Stack>
      </Paper>
    </Box>
  )
}
