import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'

// The mark is also in public/favicon.svg
export function Logo() {
  return (
    <Stack direction="row" dir="ltr" sx={{ alignItems: 'center', gap: 1 }}>
      <svg width="28" height="28" viewBox="4 4 24 24" fill="none" aria-hidden="true">
        <path
          d="M25 9h-6a5 5 0 0 0-5 5v4a5 5 0 0 1-5 5"
          stroke="#d3ee9f"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle cx="24" cy="9" r="3" fill="#00463c" stroke="#fff" strokeWidth="2" />
        <circle cx="8.5" cy="23" r="3.5" fill="#ff6f59" />
      </svg>
      <Box component="span" sx={{ fontSize: '1.25rem', fontWeight: 700 }}>
        Job-flow
      </Box>
    </Stack>
  )
}
