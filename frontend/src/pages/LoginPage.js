import React, { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Card,
  TextField,
  Button,
  Typography,
  Link,
  Alert,
  CircularProgress,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import BoltIcon from '@mui/icons-material/Bolt';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { toast } from 'react-toastify';
import { useAuthStore } from '../store/index';
import { authService } from '../services/api';
import Navbar from '../components/Navbar';

const validationSchema = yup.object({
  loginEmail: yup.string('Enter your email').email('Enter a valid email').required('Email is required'),
  loginPassword: yup
    .string('Enter your password')
    .min(6, 'Password should be of minimum 6 characters length')
    .required('Password is required'),
});

const LoginPage = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const { setAuth } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const formik = useFormik({
    initialValues: {
      loginEmail: '',
      loginPassword: '',
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        setLoading(true);
        setError('');

        const response = await authService.login({
          email: values.loginEmail,
          password: values.loginPassword,
        });
        const { user, token } = response.data;

        setAuth(user, token);
        toast.success('Login successful!');

        if (user.role === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/dashboard');
        }
      } catch (err) {
        const isPending = err.response?.data?.pending;
        const errorMessage = err.response?.data?.message || 'Login failed. Please try again.';
        setError(errorMessage);
        if (isPending) {
          toast.warning('Account awaiting admin approval.');
        } else {
          toast.error(errorMessage);
        }
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <Box sx={{ bgcolor: theme.palette.background.default, minHeight: '100vh' }}>
      <Navbar />
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: { xs: 2, sm: 4 },
          minHeight: 'calc(100vh - 72px)',
        }}
      >
        <Box sx={{ maxWidth: 1000, width: '100%', display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: { xs: 4, md: 8 }, alignItems: 'center' }}>
          {/* Left side - branding */}
          <Box
            className="animate-slide-in"
            sx={{
              flex: 1,
              color: theme.palette.text.primary,
              order: { xs: 2, md: 1 },
              textAlign: { xs: 'center', md: 'left' },
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4, justifyContent: { xs: 'center', md: 'flex-start' } }}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: '10px',
                  bgcolor: theme.palette.text.primary,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <BoltIcon sx={{ color: theme.palette.background.default, fontSize: 24 }} />
              </Box>
              <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: '-0.02em' }}>
                Broadcast
              </Typography>
            </Box>

            <Typography
              variant="h2"
              sx={{
                fontWeight: 900,
                mb: 2,
                fontSize: { xs: '2rem', sm: '2.5rem' },
                letterSpacing: '-0.03em',
                lineHeight: 1.1,
              }}
            >
              Welcome
              <br />
              back.
            </Typography>
            <Typography variant="body1" sx={{ color: theme.palette.text.secondary, mb: 4, maxWidth: 360, mx: { xs: 'auto', md: 0 } }}>
              Sign in to access your secure broadcast communication platform.
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, maxWidth: 280, mx: { xs: 'auto', md: 0 } }}>
              {['Private one-way messaging', 'Hidden member identities', 'Real-time delivery alerts'].map((item, i) => (
                <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box
                    sx={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      bgcolor: theme.palette.text.primary,
                      flexShrink: 0,
                    }}
                  />
                  <Typography variant="body2" sx={{ color: theme.palette.text.secondary, fontWeight: 500 }}>
                    {item}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>

          {/* Right side - form */}
          <Card
            className="animate-scale-in"
            sx={{
              flex: 1,
              maxWidth: 420,
              width: '100%',
              p: { xs: 3, sm: 4.5 },
              borderRadius: '18px',
              order: { xs: 1, md: 2 },
            }}
          >
            <Typography
              variant="h4"
              sx={{
                mb: 0.5,
                fontWeight: 800,
                color: theme.palette.text.primary,
                fontSize: { xs: '1.6rem', sm: '1.8rem' },
                letterSpacing: '-0.02em',
              }}
            >
              Sign In
            </Typography>
            <Typography variant="body2" sx={{ color: theme.palette.text.secondary, mb: 3.5 }}>
              Enter your credentials to continue
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 2.5 }}>
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={formik.handleSubmit} autoComplete="off" noValidate>
              <Box sx={{ display: 'none' }} aria-hidden="true">
                <input type="text" name="username" autoComplete="username" tabIndex={-1} />
                <input type="password" name="password" autoComplete="current-password" tabIndex={-1} />
              </Box>

              <TextField
                fullWidth
                id="loginEmail"
                name="loginEmail"
                label="Email Address"
                type="email"
                value={formik.values.loginEmail}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.loginEmail && Boolean(formik.errors.loginEmail)}
                helperText={formik.touched.loginEmail && formik.errors.loginEmail}
                margin="normal"
                placeholder="you@example.com"
                size="small"
                autoComplete="off"
                spellCheck="false"
                inputProps={{
                  autoComplete: 'off',
                  autoCapitalize: 'none',
                }}
              />

              <TextField
                fullWidth
                id="loginPassword"
                name="loginPassword"
                label="Password"
                type="password"
                value={formik.values.loginPassword}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.loginPassword && Boolean(formik.errors.loginPassword)}
                helperText={formik.touched.loginPassword && formik.errors.loginPassword}
                margin="normal"
                placeholder="••••••••"
                size="small"
                autoComplete="new-password"
                inputProps={{
                  autoComplete: 'new-password',
                }}
              />

              <Box sx={{ textAlign: 'right', mt: 0.5, mb: 1 }}>
                <Link
                  component={RouterLink}
                  to="/forgot-password"
                  sx={{
                    fontSize: '0.8rem',
                    color: theme.palette.text.secondary,
                    fontWeight: 600,
                    textDecoration: 'none',
                    '&:hover': { color: theme.palette.primary.main },
                    transition: 'color 0.2s',
                  }}
                >
                  Forgot Password?
                </Link>
              </Box>

              <Button
                color="primary"
                variant="contained"
                fullWidth
                type="submit"
                endIcon={!loading && <ArrowForwardIcon />}
                sx={{
                  mt: 3,
                  mb: 2,
                  py: 1.4,
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  borderRadius: '10px',
                }}
                disabled={loading}
              >
                {loading ? <CircularProgress size={22} color="inherit" /> : 'Sign In'}
              </Button>

              <Typography variant="body2" sx={{ textAlign: 'center', mt: 2.5, color: theme.palette.text.secondary }}>
                Don't have an account?{' '}
                <Link
                  component={RouterLink}
                  to="/register"
                  sx={{
                    fontWeight: 700,
                    cursor: 'pointer',
                    color: theme.palette.text.primary,
                    textDecoration: 'none',
                    borderBottom: `1.5px solid ${theme.palette.text.primary}`,
                    '&:hover': { opacity: 0.7 },
                    transition: 'opacity 0.2s',
                  }}
                >
                  Sign up
                </Link>
              </Typography>
            </Box>
          </Card>
        </Box>
      </Box>
    </Box>
  );
};

export default LoginPage;
