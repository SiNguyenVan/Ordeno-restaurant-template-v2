import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: {
      main: '#EE4D2D',
      dark: '#D73211',
      light: '#FF6442',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#FFB800',
      dark: '#E09F00',
      light: '#FFCB3B',
      contrastText: '#1F2226',
    },
    success: {
      main: '#00B14F',
      dark: '#009240',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#F5F6F8',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#1F2226',
      secondary: '#6C757D',
    },
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", "Be Vietnam Pro", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    h1: { fontWeight: 800 },
    h2: { fontWeight: 800 },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    button: {
      textTransform: 'none',
      fontWeight: 700,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: '8px 20px',
          boxShadow: 'none',
          transition: 'all 0.2s ease',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(238, 77, 45, 0.25)',
          },
        },
        containedPrimary: {
          backgroundColor: '#EE4D2D',
          '&:hover': {
            backgroundColor: '#D73211',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)',
          border: '1px solid #ECEEF1',
          transition: 'all 0.25s ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.1)',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          borderRadius: 8,
        },
      },
    },
  },
});
