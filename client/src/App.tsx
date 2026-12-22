import AppBar from '@mui/material/AppBar'
import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import { ServerStatus } from './ServerStatus.tsx'

export default function App() {
  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="span">
            Job-flow
          </Typography>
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
