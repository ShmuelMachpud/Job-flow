import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Container from '@mui/material/Container'
import { Navigate, Route, Routes } from 'react-router'
import { LoginPage } from './features/auth/components/LoginPage.tsx'
import { UserMenu } from './features/auth/components/UserMenu.tsx'
import { useAuth } from './features/auth/hooks/useAuth.ts'
import { CompaniesPage } from './features/companies/components/CompaniesPage.tsx'
import { ContactPage } from './features/contacts/components/ContactPage.tsx'
import { ContactsPage } from './features/contacts/components/ContactsPage.tsx'
import { CvsPage } from './features/cvs/components/CvsPage.tsx'
import { JobPage } from './features/jobs/components/JobPage.tsx'
import { JobsPage } from './features/jobs/components/JobsPage.tsx'
import { BottomNav } from './features/navigation/components/BottomNav.tsx'
import { TopBar } from './features/navigation/components/TopBar.tsx'
import { PlatformPage } from './features/platforms/components/PlatformPage.tsx'
import { PlatformsPage } from './features/platforms/components/PlatformsPage.tsx'
import { PublicationPage } from './features/publications/components/PublicationPage.tsx'
import { TasksPage } from './features/tasks/components/TasksPage.tsx'
import { TasksProvider } from './features/tasks/components/TasksProvider.tsx'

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
    <TasksProvider>
      <Box sx={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
        <TopBar userMenu={<UserMenu user={state.user} onSignOut={signOut} />} />
        <Box component="main" sx={{ flexGrow: 1 }}>
          <Routes>
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/jobs/:id" element={<JobPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/contacts" element={<ContactsPage />} />
            <Route path="/contacts/:id" element={<ContactPage />} />
            <Route path="/companies" element={<CompaniesPage />} />
            <Route path="/platforms" element={<PlatformsPage />} />
            <Route path="/platforms/:id" element={<PlatformPage />} />
            <Route path="/publications/:id" element={<PublicationPage />} />
            <Route path="/cvs" element={<CvsPage />} />
            <Route path="*" element={<Navigate to="/jobs" replace />} />
          </Routes>
        </Box>
        <BottomNav />
      </Box>
    </TasksProvider>
  )
}
