import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Button,
  Typography,
  Grid,
  Card,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useAuthStore } from '../store/index';
import SendIcon from '@mui/icons-material/Send';
import GroupsIcon from '@mui/icons-material/Groups';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import ShieldIcon from '@mui/icons-material/Shield';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import BoltIcon from '@mui/icons-material/Bolt';

const HomePage = () => {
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
    } else {
      navigate('/login');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const features = [
    {
      icon: <SendIcon sx={{ fontSize: 28 }} />,
      title: 'Broadcast Messaging',
      description: 'Send messages to many users at once while keeping each delivery completely private.',
      number: '01',
    },
    {
      icon: <GroupsIcon sx={{ fontSize: 28 }} />,
      title: 'Group Management',
      description: 'Create groups, control membership, and maintain full admin visibility over everything.',
      number: '02',
    },
    {
      icon: <NotificationsActiveIcon sx={{ fontSize: 28 }} />,
      title: 'Real-Time Alerts',
      description: 'Users are notified instantly the moment a new admin message arrives in their inbox.',
      number: '03',
    },
    {
      icon: <ShieldIcon sx={{ fontSize: 28 }} />,
      title: 'Privacy First',
      description: 'Members cannot see one another, view group lists, or reply inside the platform.',
      number: '04',
    },
  ];

  const stats = [
    { value: 'End-to-End', label: 'Message Privacy' },
    { value: 'Real-Time', label: 'Delivery Tracking' },
    { value: 'Zero', label: 'Member Visibility' },
  ];

  return (
    <Box sx={{ bgcolor: theme.palette.background.default, minHeight: '100vh' }}>
      {/* Navbar */}
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          bgcolor: theme.palette.mode === 'light' ? 'rgba(255,255,255,0.88)' : 'rgba(10,10,10,0.88)',
          backdropFilter: 'blur(16px)',
          borderBottom: `1px solid ${theme.palette.divider}`,
          py: 1.5,
          px: { xs: 2, sm: 3 },
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: '8px',
                  bgcolor: theme.palette.text.primary,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <BoltIcon sx={{ color: theme.palette.background.default, fontSize: 20 }} />
              </Box>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 800,
                  color: theme.palette.text.primary,
                  letterSpacing: '-0.02em',
                  fontSize: '1.05rem',
                }}
              >
                Broadcast
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              {isAuthenticated ? (
                <>
                  <Typography
                    variant="body2"
                    sx={{
                      color: theme.palette.text.secondary,
                      display: { xs: 'none', sm: 'block' },
                      mr: 1,
                    }}
                  >
                    {user?.first_name}
                  </Typography>
                  <Button
                    size="small"
                    variant="contained"
                    onClick={handleGetStarted}
                    sx={{ px: 2.5, py: 0.8 }}
                  >
                    Dashboard
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={handleLogout}
                    sx={{ px: 2, py: 0.8 }}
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
                    sx={{ px: 2.5, py: 0.8 }}
                  >
                    Sign Up
                  </Button>
                </>
              )}
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Hero */}
      <Box
        sx={{
          py: { xs: 10, md: 16 },
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Decorative background circles */}
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: { xs: 300, md: 600 },
            height: { xs: 300, md: 600 },
            borderRadius: '50%',
            border: `1px solid ${theme.palette.divider}`,
            opacity: 0.5,
            pointerEvents: 'none',
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: { xs: 500, md: 900 },
            height: { xs: 500, md: 900 },
            borderRadius: '50%',
            border: `1px solid ${theme.palette.divider}`,
            opacity: 0.25,
            pointerEvents: 'none',
          }}
        />

        <Container maxWidth="md" sx={{ position: 'relative', zIndex: 1 }}>
          <Typography
            variant="overline"
            className="animate-fade-in"
            sx={{
              color: theme.palette.text.secondary,
              mb: 3,
              display: 'block',
            }}
          >
            Secure Communication Platform
          </Typography>
          <Typography
            variant="h1"
            className="animate-fade-in-up"
            sx={{
              fontWeight: 900,
              mb: 3,
              fontSize: { xs: '2.5rem', sm: '3.2rem', md: '4rem' },
              lineHeight: 1.05,
              letterSpacing: '-0.04em',
              color: theme.palette.text.primary,
            }}
          >
            Broadcast Messages.
            <br />
            Protect Privacy.
          </Typography>
          <Typography
            variant="h6"
            className="animate-fade-in-up delay-1"
            sx={{
              fontWeight: 400,
              mb: 5,
              fontSize: { xs: '1rem', sm: '1.15rem' },
              color: theme.palette.text.secondary,
              maxWidth: 520,
              mx: 'auto',
              lineHeight: 1.6,
            }}
          >
            One-way messaging where admins control the conversation
            and every member stays completely anonymous.
          </Typography>
          <Box
            className="animate-fade-in-up delay-2"
            sx={{ display: 'flex', gap: 1.5, justifyContent: 'center', flexWrap: 'wrap' }}
          >
            <Button
              variant="contained"
              size="large"
              endIcon={<ArrowForwardIcon />}
              onClick={handleGetStarted}
              sx={{
                px: 4,
                py: 1.5,
                fontSize: '1rem',
                fontWeight: 700,
                borderRadius: '10px',
              }}
            >
              Get Started
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate('/register')}
              sx={{
                px: 4,
                py: 1.5,
                fontSize: '1rem',
                borderRadius: '10px',
              }}
            >
              Create Account
            </Button>
          </Box>
        </Container>
      </Box>

      {/* Stats */}
      <Box sx={{ py: { xs: 4, md: 6 }, borderTop: `1px solid ${theme.palette.divider}`, borderBottom: `1px solid ${theme.palette.divider}` }}>
        <Container maxWidth="md">
          <Grid container spacing={2}>
            {stats.map((stat, index) => (
              <Grid item xs={12} sm={4} key={index}>
                <Box
                  className={`animate-fade-in-up delay-${index + 1}`}
                  sx={{ textAlign: 'center', py: 2 }}
                >
                  <Typography
                    variant="h4"
                    sx={{
                      fontWeight: 900,
                      color: theme.palette.text.primary,
                      mb: 0.5,
                      fontSize: { xs: '1.3rem', md: '1.5rem' },
                    }}
                  >
                    {stat.value}
                  </Typography>
                  <Typography variant="body2" sx={{ color: theme.palette.text.secondary, fontWeight: 500 }}>
                    {stat.label}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Features */}
      <Box sx={{ py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: { xs: 6, md: 8 } }}>
            <Typography
              variant="overline"
              sx={{ color: theme.palette.text.secondary, mb: 2, display: 'block' }}
            >
              Features
            </Typography>
            <Typography
              variant="h2"
              sx={{
                fontWeight: 800,
                color: theme.palette.text.primary,
                fontSize: { xs: '1.8rem', sm: '2.2rem' },
              }}
            >
              Everything you need
            </Typography>
          </Box>
          <Grid container spacing={3}>
            {features.map((feature, index) => (
              <Grid item xs={12} sm={6} key={index}>
                <Card
                  className={`animate-scale-in delay-${index + 1}`}
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    p: { xs: 3, sm: 4 },
                    borderRadius: '16px',
                    cursor: 'default',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: `0 12px 40px ${theme.palette.mode === 'light' ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.04)'}`,
                    },
                    transition: 'all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: '12px',
                        bgcolor: theme.palette.text.primary,
                        color: theme.palette.background.default,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {feature.icon}
                    </Box>
                    <Typography
                      variant="h3"
                      sx={{
                        color: theme.palette.divider,
                        fontWeight: 900,
                        fontSize: '2.5rem',
                        lineHeight: 1,
                      }}
                    >
                      {feature.number}
                    </Typography>
                  </Box>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 700,
                      mb: 1.5,
                      color: theme.palette.text.primary,
                      fontSize: '1.1rem',
                    }}
                  >
                    {feature.title}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: theme.palette.text.secondary,
                      lineHeight: 1.65,
                    }}
                  >
                    {feature.description}
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* CTA */}
      <Box
        sx={{
          py: { xs: 8, md: 12 },
          textAlign: 'center',
          borderTop: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Container maxWidth="sm">
          <Typography
            variant="h3"
            sx={{
              fontWeight: 800,
              mb: 2,
              color: theme.palette.text.primary,
              fontSize: { xs: '1.6rem', sm: '2rem' },
            }}
          >
            Ready to get started?
          </Typography>
          <Typography
            variant="body1"
            sx={{ color: theme.palette.text.secondary, mb: 4, maxWidth: 400, mx: 'auto' }}
          >
            Set up your broadcast platform in minutes. No complexity, just clean communication.
          </Typography>
          <Button
            variant="contained"
            size="large"
            endIcon={<ArrowForwardIcon />}
            onClick={handleGetStarted}
            sx={{
              px: 5,
              py: 1.5,
              fontSize: '1rem',
              fontWeight: 700,
              borderRadius: '10px',
            }}
          >
            Launch Platform
          </Button>
        </Container>
      </Box>

      {/* Footer */}
      <Box
        sx={{
          py: 4,
          borderTop: `1px solid ${theme.palette.divider}`,
          textAlign: 'center',
        }}
      >
        <Container>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, mb: 1 }}>
            <Box
              sx={{
                width: 20,
                height: 20,
                borderRadius: '5px',
                bgcolor: theme.palette.text.primary,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <BoltIcon sx={{ color: theme.palette.background.default, fontSize: 14 }} />
            </Box>
            <Typography variant="body2" sx={{ fontWeight: 600, color: theme.palette.text.primary }}>
              Broadcast
            </Typography>
          </Box>
          <Typography variant="caption" sx={{ color: theme.palette.text.secondary }}>
            © 2026 Broadcast Platform. Built for secure, private communication.
          </Typography>
        </Container>
      </Box>
    </Box>
  );
};

export default HomePage;
