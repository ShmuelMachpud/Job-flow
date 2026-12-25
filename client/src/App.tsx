import Alert from '@mui/material/Alert'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Container from '@mui/material/Container'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import { Link, Navigate, Route, Routes } from 'react-router'
import { LoginPage } from './features/auth/components/LoginPage.tsx'
import { UserMenu } from './features/auth/components/UserMenu.tsx'
import { useAuth } from './features/auth/hooks/useAuth.ts'
import { CompaniesPage } from './features/companies/components/CompaniesPage.tsx'
import { ContactPage } from './features/contacts/components/ContactPage.tsx'
import { ContactsPage } from './features/contacts/components/ContactsPage.tsx'
import { HomePage } from './features/home/components/HomePage.tsx'
import { JobPage } from './features/jobs/components/JobPage.tsx'
import { JobsPage } from './features/jobs/components/JobsPage.tsx'
import { SettingsPage } from './features/settings/components/SettingsPage.tsx'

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
        <Toolbar sx={{ flexWrap: 'wrap' }}>
          <Box sx={{ flexGrow: 1 }}>
            <Typography
              variant="h6"
              component={Link}
              to="/"
              sx={{ color: 'inherit', textDecoration: 'none' }}
            >
              Job-flow
            </Typography>
          </Box>
          <Button color="inherit" component={Link} to="/jobs">
            משרות
          </Button>
          <Button color="inherit" component={Link} to="/contacts">
            אנשי קשר
          </Button>
          <Button color="inherit" component={Link} to="/companies">
            חברות
          </Button>
          <Button color="inherit" component={Link} to="/settings" sx={{ mr: 1 }}>
            הגדרות
          </Button>
          <UserMenu user={state.user} onSignOut={signOut} />
        </Toolbar>
      </AppBar>
      <Container component="main" maxWidth="md" sx={{ py: 4 }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/jobs/:id" element={<JobPage />} />
          <Route path="/contacts" element={<ContactsPage />} />
          <Route path="/contacts/:id" element={<ContactPage />} />
          <Route path="/companies" element={<CompaniesPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Container>
    </>
  )
}
