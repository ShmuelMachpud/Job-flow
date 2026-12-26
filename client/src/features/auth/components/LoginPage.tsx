import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google'
import { DarkBand } from '../../../shared/components/DarkBand.tsx'
import { Logo } from '../../../shared/components/Logo.tsx'
import { LoginRouteMap } from './LoginRouteMap.tsx'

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
    <Box
      component="main"
      sx={{
        minHeight: '100dvh',
        display: 'grid',
        gridTemplateColumns: { md: 'minmax(420px, 5fr) 6fr' },
        gridTemplateRows: { xs: '30dvh 1fr', md: '1fr' },
      }}
    >
      <Stack
        sx={{
          // Below the picture on phones, beside it on wide screens
          order: { xs: 1, md: 0 },
          justifyContent: { md: 'center' },
          px: { xs: 3, sm: 6, md: 8 },
          py: 5,
        }}
      >
        <Stack spacing={4} sx={{ width: '100%', maxWidth: 400, mx: 'auto' }}>
          <div>
            <Typography
              variant="h1"
              sx={{ fontSize: { xs: '2rem', sm: '2.25rem', md: '3rem' }, lineHeight: 1.1, mb: 1.5 }}
            >
              כל חיפוש העבודה במקום אחד
            </Typography>
            <Typography sx={{ color: 'text.secondary', fontSize: '1.0625rem' }}>
              המשרות, השלבים ואנשי הקשר שלך, מסודרים וברורים.
            </Typography>
          </div>
          {googleClientId ? (
            // Google draws its button in a light frame, which needs a light color scheme
            <Box sx={{ colorScheme: 'light', minHeight: 44 }}>
              <GoogleOAuthProvider clientId={googleClientId} locale="he">
                <GoogleLogin
                  size="large"
                  text="continue_with"
                  width={300}
                  onSuccess={({ credential }) => void handleCredential(credential)}
                  onError={() => setFailed(true)}
                />
              </GoogleOAuthProvider>
            </Box>
          ) : (
            <Alert severity="warning">
              ההתחברות עם Google עוד לא הוגדרה. חסר VITE_GOOGLE_CLIENT_ID בקובץ client/.env
            </Alert>
          )}
          {failed && <Alert severity="error">ההתחברות נכשלה. אפשר לנסות שוב.</Alert>}
        </Stack>
      </Stack>
      <DarkBand sx={{ position: 'relative', overflow: 'hidden' }}>
        <LoginRouteMap />
        <Box sx={{ position: 'absolute', top: 24, insetInlineStart: 24 }}>
          <Logo />
        </Box>
      </DarkBand>
    </Box>
  )
}
