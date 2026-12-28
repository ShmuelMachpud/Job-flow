import type { MouseEvent, ReactNode } from 'react'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Link, useLocation, useNavigate } from 'react-router'

interface PageProps {
  // Missing while the page is loading
  title?: ReactNode
  subtitle?: ReactNode
  // The list that this page belongs to, for a user that did not come from another page here
  backTo?: string
  actions?: ReactNode
  // Sits right below the title, such as tabs
  headerFooter?: ReactNode
  children: ReactNode
}

// The page's title and actions, and its content below them
export function Page({ title, subtitle, backTo, actions, headerFooter, children }: PageProps) {
  const navigate = useNavigate()
  const { key } = useLocation()

  // Returns to where the user came from, in the same place. The first page has the key "default".
  const handleBack = (event: MouseEvent) => {
    if (key === 'default' || event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    void navigate(-1)
  }

  const actionButtons = actions && (
    <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
      {actions}
    </Stack>
  )

  return (
    <Container maxWidth="md" sx={{ pt: { xs: 2, sm: 3 }, pb: { xs: 3, sm: 4 } }}>
      {backTo && (
        <Stack
          direction="row"
          sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 1.5 }}
        >
          <Button
            component={Link}
            to={backTo}
            onClick={handleBack}
            size="small"
            // Points right: back, in a right-to-left page
            startIcon={<ArrowForwardIcon />}
            sx={{ color: 'text.secondary', minWidth: 0, marginInlineStart: -0.5 }}
          >
            חזרה
          </Button>
          {actionButtons}
        </Stack>
      )}
      <Stack
        direction="row"
        sx={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 2, minHeight: 36 }}
      >
        <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
          {title && <Typography variant="h1">{title}</Typography>}
          {subtitle && (
            <Typography component="div" sx={{ color: 'text.secondary', mt: 0.5 }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        {!backTo && actionButtons}
      </Stack>
      {headerFooter && <Box sx={{ mt: { xs: 1, sm: 2 } }}>{headerFooter}</Box>}
      <Stack spacing={3} sx={{ mt: { xs: 2, sm: 3 } }}>
        {children}
      </Stack>
    </Container>
  )
}
