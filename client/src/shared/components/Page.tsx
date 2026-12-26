import type { ReactNode } from 'react'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Link } from 'react-router'
import { DarkBand } from './DarkBand.tsx'

interface PageProps {
  // Missing while the page is loading
  title?: ReactNode
  subtitle?: ReactNode
  // The list that this page belongs to
  back?: { to: string; label: string }
  actions?: ReactNode
  // Sits at the bottom of the green band, such as tabs
  bandFooter?: ReactNode
  children: ReactNode
}

// The green band with the page's title, and the page's content below it
export function Page({ title, subtitle, back, actions, bandFooter, children }: PageProps) {
  return (
    <>
      <DarkBand>
        <Container maxWidth="md" sx={{ pt: { xs: 2, sm: 4 }, pb: bandFooter ? 0 : 4 }}>
          {back && (
            <Button
              component={Link}
              to={back.to}
              size="small"
              // Points right: back, in a right-to-left page
              startIcon={<ArrowForwardIcon />}
              sx={{ color: 'text.secondary', mb: 1, marginInlineStart: -0.5 }}
            >
              {back.label}
            </Button>
          )}
          <Stack
            direction="row"
            sx={{
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: 2,
              minHeight: 44,
            }}
          >
            <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
              {title && <Typography variant="h1">{title}</Typography>}
              {subtitle && (
                <Typography component="div" sx={{ color: 'text.secondary', mt: 0.5 }}>
                  {subtitle}
                </Typography>
              )}
            </Box>
            {actions && (
              <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
                {actions}
              </Stack>
            )}
          </Stack>
          {bandFooter && <Box sx={{ mt: 3 }}>{bandFooter}</Box>}
        </Container>
      </DarkBand>
      <Container maxWidth="md" sx={{ py: { xs: 3, sm: 4 } }}>
        <Stack spacing={3}>{children}</Stack>
      </Container>
    </>
  )
}
