import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Container, Button, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useAuthStore } from '../store/index';
import NotificationMenu from './NotificationMenu';
import BoltIcon from '@mui/icons-material/Bolt';

const Navbar = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const { isAuthenticated, user, logout } = useAuthStore();

  const handleGetStarted = () => {
    if (isAuthenticated) {
      if (user?.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/dashboard');
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <Box
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        bgcolor: theme.palette.mode === 'light' ? 'rgba(255,255,255,0.88)' : 'rgba(10,10,10,0.88)',
        backdropFilter: 'blur(16px)',
        borderBottom: `1px solid ${theme.palette.divider}`,
        px: { xs: 2, sm: 3 },
      }}
    >
      <Container maxWidth="xl">
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            py: 1.5,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              cursor: 'pointer',
              '&:hover': { opacity: 0.8 },
              transition: 'opacity 0.2s',
            }}
            onClick={() => navigate('/')}
          >
            <Box
              sx={{
                width: 30,
                height: 30,
                borderRadius: '8px',
                bgcolor: theme.palette.text.primary,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <BoltIcon sx={{ color: theme.palette.background.default, fontSize: 18 }} />
            </Box>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 800,
                color: theme.palette.text.primary,
                letterSpacing: '-0.02em',
                fontSize: '1rem',
                display: { xs: 'none', sm: 'block' },
              }}
            >
              Broadcast
            </Typography>
          </Box>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            {isAuthenticated ? (
              <>
                <Typography
                  variant="body2"
                  sx={{
                    color: theme.palette.text.secondary,
                    display: { xs: 'none', md: 'block' },
                    mr: 1,
                    fontWeight: 500,
                  }}
                >
                  {user?.first_name}
                </Typography>
                <Button
                  size="small"
                  onClick={handleGetStarted}
                  sx={{
                    color: theme.palette.text.primary,
                    fontWeight: 600,
                    '&:hover': { bgcolor: 'transparent', opacity: 0.7 },
                  }}
                >
                  Dashboard
                </Button>
                <NotificationMenu />
                <Button
                  size="small"
                  variant="outlined"
                  onClick={handleLogout}
                  sx={{ fontWeight: 600, px: 2 }}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  size="small"
                  onClick={() => navigate('/login')}
                  sx={{
                    color: theme.palette.text.primary,
                    fontWeight: 500,
                    '&:hover': { bgcolor: 'transparent', opacity: 0.7 },
                  }}
                >
                  Login
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  onClick={() => navigate('/register')}
                  sx={{ px: 2.5 }}
                >
                  Sign Up
                </Button>
              </>
            )}
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Navbar;
