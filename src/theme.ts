import { createTheme } from '@mui/material/styles'

export const theme = createTheme({
  palette: {
    primary: { main: '#7C2D42' },
    secondary: { main: '#B4863E' },
    background: { default: '#FBF6EE' },
    text: { primary: '#2A1B22' },
  },
  typography: {
    fontFamily: "'Manrope', sans-serif",
  },
  shape: {
    borderRadius: 14,
  },
})
