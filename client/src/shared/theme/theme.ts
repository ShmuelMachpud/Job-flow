import { createTheme } from '@mui/material/styles'
import { heIL } from '@mui/material/locale'

export const theme = createTheme(
  {
    direction: 'rtl',
    colorSchemes: { light: true, dark: true },
    typography: {
      fontFamily: '"Heebo Variable", Arial, sans-serif',
    },
  },
  heIL,
)
