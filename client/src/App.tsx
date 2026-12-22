import Alert from '@mui/material/Alert'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import { LoginPage } from './features/auth/components/LoginPage.tsx'
import { UserMenu } from './features/auth/components/UserMenu.tsx'
import { useAuth } from './features/auth/hooks/useAuth.ts'
import { ServerStatus } from './features/health/components/ServerStatus.tsx'

export default function App() {
  const { state, retry, signIn, signOut } = useAuth()

  if (state.status === 'loading') {
    return (
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <CircularProgress aria-label="טוען" />
      </Box>
    )
  }

  if (state.status === 'error') {
    return (
      <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void retry()}>
              ניסיון נוסף
            </Button>
          }
        >
          לא הצלחנו לטעון את המערכת. כדאי לבדוק שהשרת ומסד הנתונים פועלים.
        </Alert>
      </Container>
    )
  }

  if (state.status === 'signed-out') return <LoginPage onSignIn={signIn} />

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="span" sx={{ flexGrow: 1 }}>
            Job-flow
          </Typography>
          <UserMenu user={state.user} onSignOut={signOut} />
        </Toolbar>
      </AppBar>
      <Container component="main" maxWidth="md" sx={{ py: 4 }}>
        <Stack spacing={3}>
          <div>
            <Typography variant="h4" component="h1" gutterBottom>
              ניהול חיפוש עבודה
            </Typography>
            <Typography sx={{ color: 'text.secondary' }}>
              מעקב אחרי משרות, שליחת קורות חיים וקשרים עם מגייסים וחברות
            </Typography>
          </div>
          <ServerStatus />
        </Stack>
      </Container>
    </>
  )
}
