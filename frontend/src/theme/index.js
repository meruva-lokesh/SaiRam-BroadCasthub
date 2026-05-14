import { createTheme } from '@mui/material/styles';

const createAppTheme = (mode = 'light') => {
  const isLightMode = mode === 'light';

  const palette = isLightMode
    ? {
        primary: {
          main: '#000000',
          light: '#2A2A2A',
          dark: '#000000',
          contrastText: '#FFFFFF',
        },
        secondary: {
          main: '#555555',
          light: '#777777',
          dark: '#333333',
          contrastText: '#FFFFFF',
        },
        success: { main: '#222222', light: '#444444', dark: '#111111' },
        warning: { main: '#444444', light: '#666666', dark: '#222222' },
        error: { main: '#222222', light: '#555555', dark: '#000000' },
        info: { main: '#555555', light: '#888888', dark: '#333333' },
        background: {
          default: '#FAFAFA',
          paper: '#FFFFFF',
        },
        text: {
          primary: '#0A0A0A',
          secondary: '#6B6B6B',
        },
        divider: '#E5E5E5',
      }
    : {
        primary: {
          main: '#FFFFFF',
          light: '#FFFFFF',
          dark: '#D0D0D0',
          contrastText: '#000000',
        },
        secondary: {
          main: '#AAAAAA',
          light: '#CCCCCC',
          dark: '#888888',
          contrastText: '#000000',
        },
        success: { main: '#D0D0D0', light: '#FFFFFF', dark: '#AAAAAA' },
        warning: { main: '#BBBBBB', light: '#DDDDDD', dark: '#999999' },
        error: { main: '#E0E0E0', light: '#FFFFFF', dark: '#BBBBBB' },
        info: { main: '#CCCCCC', light: '#EEEEEE', dark: '#AAAAAA' },
        background: {
          default: '#0A0A0A',
          paper: '#111111',
        },
        text: {
          primary: '#F5F5F5',
          secondary: '#999999',
        },
        divider: '#222222',
      };

  return createTheme({
    palette: {
      mode,
      ...palette,
    },
    typography: {
      fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      h1: { fontSize: '3rem', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-0.03em' },
      h2: { fontSize: '2.25rem', fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.025em' },
      h3: { fontSize: '1.75rem', fontWeight: 700, lineHeight: 1.2, letterSpacing: '-0.02em' },
      h4: { fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.25, letterSpacing: '-0.015em' },
      h5: { fontSize: '1.25rem', fontWeight: 600, lineHeight: 1.3, letterSpacing: '-0.01em' },
      h6: { fontSize: '1rem', fontWeight: 600, lineHeight: 1.4 },
      body1: { fontSize: '1rem', lineHeight: 1.6, letterSpacing: '-0.005em' },
      body2: { fontSize: '0.875rem', lineHeight: 1.5 },
      caption: { fontSize: '0.75rem', lineHeight: 1.4, letterSpacing: '0.01em' },
      button: { textTransform: 'none', fontWeight: 600, letterSpacing: '-0.005em' },
      overline: { textTransform: 'uppercase', fontWeight: 700, fontSize: '0.65rem', letterSpacing: '0.12em' },
    },
    shape: {
      borderRadius: 10,
    },
    shadows: [
      'none',
      isLightMode ? '0 1px 2px rgba(0,0,0,0.04)' : '0 1px 2px rgba(255,255,255,0.03)',
      isLightMode ? '0 2px 8px rgba(0,0,0,0.06)' : '0 2px 8px rgba(255,255,255,0.04)',
      isLightMode ? '0 4px 16px rgba(0,0,0,0.08)' : '0 4px 16px rgba(255,255,255,0.05)',
      isLightMode ? '0 8px 24px rgba(0,0,0,0.10)' : '0 8px 24px rgba(255,255,255,0.06)',
      isLightMode ? '0 12px 32px rgba(0,0,0,0.12)' : '0 12px 32px rgba(255,255,255,0.07)',
      '0 16px 40px rgba(0,0,0,0.14)',
      '0 20px 48px rgba(0,0,0,0.16)',
      '0 24px 56px rgba(0,0,0,0.18)',
      '0 28px 64px rgba(0,0,0,0.20)',
      '0 32px 72px rgba(0,0,0,0.22)',
      ...Array(14).fill('none'),
    ],
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            borderRadius: 8,
            fontSize: '0.9rem',
            fontWeight: 600,
            padding: '10px 20px',
            boxShadow: 'none',
            transition: 'all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
            '&:hover': {
              transform: 'translateY(-1px)',
              boxShadow: isLightMode ? '0 4px 12px rgba(0,0,0,0.1)' : '0 4px 12px rgba(255,255,255,0.08)',
            },
            '&:active': {
              transform: 'translateY(0)',
            },
          },
          containedPrimary: {
            background: isLightMode ? '#000000' : '#FFFFFF',
            color: isLightMode ? '#FFFFFF' : '#000000',
            '&:hover': {
              background: isLightMode ? '#1A1A1A' : '#EEEEEE',
            },
          },
          outlinedPrimary: {
            borderColor: isLightMode ? '#D5D5D5' : '#333333',
            borderWidth: '1.5px',
            color: palette.text.primary,
            '&:hover': {
              borderColor: palette.text.primary,
              borderWidth: '1.5px',
              backgroundColor: isLightMode ? '#F5F5F5' : '#1A1A1A',
            },
          },
          containedSecondary: {
            background: isLightMode ? '#F0F0F0' : '#1A1A1A',
            color: palette.text.primary,
            border: `1px solid ${palette.divider}`,
            '&:hover': {
              background: isLightMode ? '#E5E5E5' : '#252525',
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundColor: palette.background.paper,
            borderRadius: 14,
            boxShadow: isLightMode
              ? '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06)'
              : '0 1px 3px rgba(255,255,255,0.03)',
            border: `1px solid ${palette.divider}`,
            transition: 'all 0.25s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
            '&:hover': {
              boxShadow: isLightMode
                ? '0 8px 28px rgba(0,0,0,0.08)'
                : '0 8px 28px rgba(255,255,255,0.05)',
            },
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              color: palette.text.primary,
              borderRadius: 10,
              backgroundColor: isLightMode ? '#FAFAFA' : '#0A0A0A',
              transition: 'all 0.2s ease',
              '& fieldset': {
                borderColor: palette.divider,
                borderWidth: '1.5px',
                transition: 'border-color 0.2s ease',
              },
              '&:hover fieldset': {
                borderColor: isLightMode ? '#AAAAAA' : '#444444',
              },
              '&.Mui-focused fieldset': {
                borderColor: palette.text.primary,
                borderWidth: '2px',
              },
              '&.Mui-focused': {
                backgroundColor: palette.background.paper,
              },
            },
            '& .MuiInputLabel-root': {
              color: palette.text.secondary,
              fontWeight: 500,
              '&.Mui-focused': {
                color: palette.text.primary,
                fontWeight: 600,
              },
            },
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            background: isLightMode ? 'rgba(255,255,255,0.85)' : 'rgba(10,10,10,0.85)',
            backdropFilter: 'blur(12px)',
            color: palette.text.primary,
            borderBottom: `1px solid ${palette.divider}`,
            boxShadow: 'none',
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            fontWeight: 600,
            fontSize: '0.75rem',
            backgroundColor: isLightMode ? '#F0F0F0' : '#1A1A1A',
            color: palette.text.primary,
            border: `1px solid ${palette.divider}`,
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundColor: palette.background.paper,
            backgroundImage: 'none',
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            border: `1px solid ${palette.divider}`,
          },
          standardError: {
            backgroundColor: isLightMode ? '#F5F5F5' : '#141414',
            color: palette.text.primary,
            borderLeft: `3px solid ${palette.text.primary}`,
          },
          standardSuccess: {
            backgroundColor: isLightMode ? '#F8F8F8' : '#141414',
            color: palette.text.primary,
            borderLeft: `3px solid ${palette.text.primary}`,
          },
          standardWarning: {
            backgroundColor: isLightMode ? '#F8F8F8' : '#141414',
            color: palette.text.primary,
            borderLeft: `3px solid ${palette.text.secondary}`,
          },
          standardInfo: {
            backgroundColor: isLightMode ? '#F8F8F8' : '#141414',
            color: palette.text.primary,
            borderLeft: `3px solid ${palette.text.secondary}`,
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            backgroundColor: palette.background.paper,
            backgroundImage: 'none',
            border: `1px solid ${palette.divider}`,
            borderRadius: 12,
            boxShadow: isLightMode ? '0 8px 32px rgba(0,0,0,0.12)' : '0 8px 32px rgba(0,0,0,0.4)',
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            color: palette.text.primary,
            borderRadius: 6,
            margin: '2px 6px',
            '&:hover': {
              backgroundColor: isLightMode ? '#F5F5F5' : '#1A1A1A',
            },
            '&.Mui-selected': {
              backgroundColor: isLightMode ? '#F0F0F0' : '#1C1C1C',
              color: palette.text.primary,
            },
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: 0,
            transition: 'all 0.15s ease',
            '&:hover': {
              backgroundColor: isLightMode ? '#F7F7F7' : '#161616',
            },
            '&.Mui-selected': {
              backgroundColor: isLightMode ? '#F0F0F0' : '#1A1A1A',
              borderLeft: `3px solid ${palette.text.primary}`,
              '&:hover': {
                backgroundColor: isLightMode ? '#EDEDED' : '#1C1C1C',
              },
            },
          },
        },
      },
      MuiAvatar: {
        styleOverrides: {
          root: {
            fontWeight: 700,
            fontSize: '0.9rem',
          },
        },
      },
      MuiDivider: {
        styleOverrides: {
          root: {
            borderColor: palette.divider,
          },
        },
      },
    },
  });
};

export default createAppTheme;
