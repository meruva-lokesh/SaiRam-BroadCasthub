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
  Grid,
  Chip,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { toast } from 'react-toastify';
import { authService } from '../services/api';
import Navbar from '../components/Navbar';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';

const validationSchema = yup.object({
  givenName: yup.string('Enter your first name').required('First name is required'),
  familyName: yup.string('Enter your last name').required('Last name is required'),
  accountEmail: yup
    .string('Enter your email')
    .email('Enter a valid email')
    .required('Email is required'),
  accountPassword: yup
    .string('Enter your password')
    .min(6, 'Password should be at least 6 characters')
    .required('Password is required'),
  confirmPassword: yup
    .string('Confirm password')
    .oneOf([yup.ref('accountPassword'), null], 'Passwords must match')
    .required('Confirm password is required'),
});

const RegisterPage = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [registered, setRegistered] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');

  const formik = useFormik({
    initialValues: {
      givenName: '',
      familyName: '',
      accountEmail: '',
      accountPassword: '',
      confirmPassword: '',
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        setLoading(true);
        setError('');

        await authService.registerUser({
          first_name: values.givenName,
          last_name: values.familyName,
          email: values.accountEmail,
          password: values.accountPassword,
        });

        // Registration succeeded — user is pending, do NOT issue JWT
        setRegisteredEmail(values.accountEmail);
        setRegistered(true);
        toast.success('Account created! Awaiting admin approval.');
      } catch (err) {
        const errorMessage =
          err.response?.data?.message || 'Registration failed. Please try again.';
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setLoading(false);
      }
    },
  });

  /* ── Pending approval state ────────────────────────────────────────── */
  if (registered) {
    return (
      <Box sx={{ bgcolor: theme.palette.background.default, minHeight: '100vh' }}>
        <Navbar />
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 'calc(100vh - 72px)',
            px: 2,
          }}
        >
          <Card
            sx={{
              maxWidth: 480,
              width: '100%',
              p: { xs: 3, sm: 5 },
              borderRadius: '20px',
              textAlign: 'center',
            }}
          >
            <Box
              sx={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                bgcolor: 'warning.light',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 3,
              }}
            >
              <HourglassEmptyIcon sx={{ fontSize: 36, color: 'warning.dark' }} />
            </Box>

            <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.02em' }}>
              Almost there!
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              Your account has been created and is waiting for admin approval.
            </Typography>

            <Chip
              icon={<CheckCircleIcon />}
              label={registeredEmail}
              color="success"
              variant="outlined"
              sx={{ mb: 3 }}
            />

            <Alert severity="info" sx={{ textAlign: 'left', mb: 3 }}>
              You will receive an email at <strong>{registeredEmail}</strong> as soon as an admin
              approves your account. This usually takes a short time.
            </Alert>

            <Button
              fullWidth
              variant="contained"
              onClick={() => navigate('/login')}
              sx={{ borderRadius: '10px', py: 1.4, fontWeight: 700 }}
            >
              Go to Login
            </Button>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
              Already approved?{' '}
              <Link
                component={RouterLink}
                to="/login"
                sx={{ fontWeight: 700, color: theme.palette.primary.main }}
              >
                Sign In
              </Link>
            </Typography>
          </Card>
        </Box>
      </Box>
    );
  }

  /* ── Registration form ─────────────────────────────────────────────── */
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
        <Box
          sx={{
            maxWidth: 1000,
            width: '100%',
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            gap: { xs: 4, md: 8 },
            alignItems: 'center',
          }}
        >
          {/* Left side — branding */}
          <Box
            className="animate-slide-in"
            sx={{
              flex: 1,
              color: theme.palette.text.primary,
              order: { xs: 2, md: 1 },
              textAlign: { xs: 'center', md: 'left' },
            }}
          >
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
              Create your
              <br />
              account.
            </Typography>
            <Typography
              variant="body1"
              sx={{ color: theme.palette.text.secondary, mb: 4, maxWidth: 360, mx: { xs: 'auto', md: 0 } }}
            >
              Join a secure broadcast platform built for privacy-first communication. Your account
              will be reviewed by an admin before activation.
            </Typography>

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5,
                maxWidth: 280,
                mx: { xs: 'auto', md: 0 },
              }}
            >
              {[
                'Admin-approved account setup',
                'Private group broadcasts',
                'Real-time message notifications',
              ].map((item, i) => (
                <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box
                    sx={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      bgcolor: theme.palette.primary.main,
                      flexShrink: 0,
                    }}
                  />
                  <Typography
                    variant="body2"
                    sx={{ color: theme.palette.text.secondary, fontWeight: 500 }}
                  >
                    {item}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>

          {/* Right side — form */}
          <Card
            className="animate-scale-in"
            sx={{
              flex: 1,
              maxWidth: 440,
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
                fontSize: { xs: '1.5rem', sm: '1.7rem' },
                letterSpacing: '-0.02em',
              }}
            >
              Register
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Fill in your details to get started
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 2.5 }}>
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={formik.handleSubmit} autoComplete="off" noValidate>
              <Grid container spacing={1.5}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    id="givenName"
                    name="givenName"
                    label="First Name"
                    value={formik.values.givenName}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.givenName && Boolean(formik.errors.givenName)}
                    helperText={formik.touched.givenName && formik.errors.givenName}
                    size="small"
                    autoComplete="off"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    id="familyName"
                    name="familyName"
                    label="Last Name"
                    value={formik.values.familyName}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.familyName && Boolean(formik.errors.familyName)}
                    helperText={formik.touched.familyName && formik.errors.familyName}
                    size="small"
                    autoComplete="off"
                  />
                </Grid>
              </Grid>

              <TextField
                fullWidth
                id="accountEmail"
                name="accountEmail"
                label="Email Address"
                type="email"
                value={formik.values.accountEmail}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.accountEmail && Boolean(formik.errors.accountEmail)}
                helperText={formik.touched.accountEmail && formik.errors.accountEmail}
                margin="normal"
                size="small"
                autoComplete="off"
                spellCheck="false"
                inputProps={{ autoComplete: 'off', autoCapitalize: 'none' }}
              />

              <TextField
                fullWidth
                id="accountPassword"
                name="accountPassword"
                label="Password"
                type="password"
                value={formik.values.accountPassword}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.accountPassword && Boolean(formik.errors.accountPassword)}
                helperText={formik.touched.accountPassword && formik.errors.accountPassword}
                margin="normal"
                placeholder="Min. 6 characters"
                size="small"
                autoComplete="new-password"
                inputProps={{ autoComplete: 'new-password' }}
              />

              <TextField
                fullWidth
                id="confirmPassword"
                name="confirmPassword"
                label="Confirm Password"
                type="password"
                value={formik.values.confirmPassword}
                autoComplete="new-password"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.confirmPassword && Boolean(formik.errors.confirmPassword)}
                helperText={formik.touched.confirmPassword && formik.errors.confirmPassword}
                margin="normal"
                size="small"
                inputProps={{ autoComplete: 'new-password' }}
              />

              <Button
                color="primary"
                variant="contained"
                fullWidth
                type="submit"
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
                {loading ? <CircularProgress size={22} color="inherit" /> : 'Create Account'}
              </Button>

              <Typography variant="body2" sx={{ textAlign: 'center', mt: 2, color: theme.palette.text.secondary }}>
                Already have an account?{' '}
                <Link
                  component={RouterLink}
                  to="/login"
                  sx={{
                    fontWeight: 700,
                    color: theme.palette.text.primary,
                    textDecoration: 'none',
                    borderBottom: `1.5px solid ${theme.palette.text.primary}`,
                    '&:hover': { opacity: 0.7 },
                    transition: 'opacity 0.2s',
                  }}
                >
                  Sign in
                </Link>
              </Typography>
            </Box>
          </Card>
        </Box>
      </Box>
    </Box>
  );
};

export default RegisterPage;
