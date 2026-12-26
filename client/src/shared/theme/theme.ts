import { createTheme } from '@mui/material/styles'
import { heIL } from '@mui/material/locale'

// The deep green of the top bar, the same in light and dark
export const BAND_COLOR = '#00463c'

export const theme = createTheme(
  {
    direction: 'rtl',
    // An attribute, so that one part of a page can use the other scheme (see DarkBand)
    cssVariables: { colorSchemeSelector: 'data-mui-color-scheme' },
    colorSchemes: {
      light: {
        palette: {
          primary: { main: BAND_COLOR, contrastText: '#ffffff' },
          warning: { main: '#ff6f59', contrastText: '#2b0904' },
          error: { main: '#b3261e' },
          background: { default: '#f5f7f3', paper: '#ffffff' },
          text: { primary: '#14211d', secondary: '#52615b' },
          divider: '#dfe5dd',
        },
      },
      dark: {
        palette: {
          primary: { main: '#d3ee9f', contrastText: '#00332b' },
          warning: { main: '#ff8672', contrastText: '#2b0904' },
          error: { main: '#ffb4a8' },
          background: { default: '#0d1412', paper: '#16201d' },
          text: { primary: '#eef4ef', secondary: '#b4c4bc' },
          divider: '#2c3a35',
        },
      },
    },
    shape: { borderRadius: 10 },
    typography: {
      fontFamily: '"Heebo Variable", Arial, sans-serif',
      h1: {
        fontSize: '1.625rem',
        fontWeight: 700,
        lineHeight: 1.25,
        '@media (min-width:600px)': { fontSize: '2rem' },
      },
      h2: { fontSize: '1.25rem', fontWeight: 700, lineHeight: 1.3 },
      button: { fontWeight: 600, textTransform: 'none' },
    },
    components: {
      MuiTabs: {
        styleOverrides: { root: { borderBottom: '1px solid var(--mui-palette-divider)' } },
      },
      MuiButton: { defaultProps: { disableElevation: true } },
      MuiPaper: {
        // Dark surfaces get their color from the palette, not from a lighter overlay
        styleOverrides: { root: { backgroundImage: 'none' } },
      },
      MuiDialog: { styleOverrides: { paper: { '&:not(.MuiDialog-paperFullScreen)': { borderRadius: 16 } } } },
      MuiDialogTitle: { styleOverrides: { root: { fontSize: '1.375rem', fontWeight: 700 } } },
      MuiDialogActions: { styleOverrides: { root: { padding: '12px 24px 20px' } } },
      MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
      MuiListItemText: { styleOverrides: { primary: { fontWeight: 600 } } },
    },
  },
  heIL,
)
