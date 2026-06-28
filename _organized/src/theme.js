import { createTheme, responsiveFontSizes } from '@mui/material/styles';

// Базова тема. Окремі дні «фарбуються» своїм акцентним кольором через makeDayTheme().
const base = {
  shape: { borderRadius: 18 },
  typography: {
    fontFamily: '"Baloo 2", "Segoe UI", "Nunito", system-ui, Roboto, Arial, sans-serif',
    h1: { fontWeight: 800 }, h2: { fontWeight: 800 }, h3: { fontWeight: 800 },
    h4: { fontWeight: 800 }, h5: { fontWeight: 700 },
    button: { fontWeight: 800, textTransform: 'none' },
  },
  components: {
    MuiButton: { styleOverrides: { root: { borderRadius: 999, paddingInline: 22 } } },
    MuiCard: { styleOverrides: { root: { borderRadius: 24 } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
  },
};

export const theme = responsiveFontSizes(
  createTheme({
    ...base,
    palette: {
      primary: { main: '#FF6B35' },
      secondary: { main: '#2EC4B6' },
      info: { main: '#7C4DFF' },
      background: { default: 'transparent', paper: '#FFFFFF' },
      text: { primary: '#2B2622' },
    },
  })
);

// Тема, пофарбована акцентом конкретного дня (для екрана дня).
export function makeDayTheme(accent, accent2) {
  return responsiveFontSizes(
    createTheme({
      ...base,
      palette: {
        primary: { main: accent || '#FF6B35' },
        secondary: { main: accent2 || '#2EC4B6' },
        background: { default: 'transparent', paper: '#FFFFFF' },
        text: { primary: '#2B2622' },
      },
    })
  );
}
