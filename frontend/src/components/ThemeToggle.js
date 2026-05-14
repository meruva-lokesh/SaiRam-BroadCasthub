import React from 'react';
import { IconButton, Tooltip } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Brightness4, Brightness7 } from '@mui/icons-material';
import { useThemeStore } from '../store/index';

const ThemeToggle = () => {
  const theme = useTheme();
  const { mode, toggleTheme } = useThemeStore();

  return (
    <Tooltip title={mode === 'light' ? 'Dark mode' : 'Light mode'} arrow>
      <IconButton
        onClick={toggleTheme}
        sx={{
          width: 44,
          height: 44,
          border: `1.5px solid ${theme.palette.divider}`,
          borderRadius: '12px',
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.text.primary,
          boxShadow: mode === 'light' ? '0 2px 8px rgba(0,0,0,0.06)' : '0 2px 8px rgba(0,0,0,0.3)',
          '&:hover': {
            backgroundColor: mode === 'dark' ? '#1A1A1A' : '#F5F5F5',
            transform: 'scale(1.05)',
          },
          transition: 'all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        }}
      >
        {mode === 'light' ? <Brightness4 sx={{ fontSize: 20 }} /> : <Brightness7 sx={{ fontSize: 20 }} />}
      </IconButton>
    </Tooltip>
  );
};

export default ThemeToggle;
