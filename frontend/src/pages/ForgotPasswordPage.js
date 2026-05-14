import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Card,
  TextField,
  Button,
  Typography,
  Link,
  Alert,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { toast } from 'react-toastify';
import { authService } from '../services/api';
import Navbar from '../components/Navbar';
import LockResetIcon from '@mui/icons-material/LockReset';
import MarkEmailReadIcon from '@mui/icons-material/MarkEmailRead';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

const steps = ['Enter Email', 'Verify OTP', 'Reset Password'];

const ForgotPasswordPage = () => {
  const theme = useTheme();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Step 1
  const [email, setEmail] = useState('');
  // Step 2
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  // Step 3
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  /* ── Step 1: Request OTP ────────────────────────────────────────────── */
  const handleRequestOTP = async () => {
    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await authService.forgotPassword({ email: email.trim() });
      toast.success('OTP sent! Check your email.');
      setActiveStep(1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /* ── Step 2: Verify OTP ─────────────────────────────────────────────── */
  const handleVerifyOTP = async () => {
    if (!otp.trim()) {
      setError('Please enter the OTP');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const response = await authService.verifyOTP({ email: email.trim(), otp: otp.trim() });
      setResetToken(response.data.resetToken);
      toast.success('OTP verified!');
      setActiveStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /* ── Step 3: Reset Password ─────────────────────────────────────────── */
  const handleResetPassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('Passwords do not match');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await authService.resetPassword({ resetToken, newPassword });
      toast.success('Password reset successfully!');
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /* ── Success screen ─────────────────────────────────────────────────── */
  if (success) {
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
              maxWidth: 440,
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
                bgcolor: 'success.light',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 3,
              }}
            >
              <CheckCircleIcon sx={{ fontSize: 36, color: 'success.dark' }} />
            </Box>
            <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
              Password Reset!
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              Your password has been reset successfully. You can now log in with your new password.
            </Typography>
            <Button
              fullWidth
              variant="contained"
              component={RouterLink}
              to="/login"
              sx={{ borderRadius: '10px', py: 1.4, fontWeight: 700 }}
            >
              Go to Login
            </Button>
          </Card>
        </Box>
      </Box>
    );
  }

  /* ── Main form ──────────────────────────────────────────────────────── */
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
          }}
        >
          {/* Header */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: '12px',
                bgcolor: theme.palette.primary.main,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <LockResetIcon sx={{ color: '#fff', fontSize: 22 }} />
            </Box>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: '-0.02em' }}>
                Forgot Password
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Reset in 3 quick steps
              </Typography>
            </Box>
          </Box>

          {/* Stepper */}
          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {error && (
            <Alert severity="error" sx={{ mb: 2.5 }} onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          {/* ── Step 1 ── */}
          {activeStep === 0 && (
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Enter your registered email address. We'll send you a one-time password.
              </Typography>
              <TextField
                fullWidth
                id="forgot-email"
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleRequestOTP()}
                size="small"
                autoComplete="off"
                spellCheck="false"
                inputProps={{ autoCapitalize: 'none' }}
                sx={{ mb: 3 }}
              />
              <Button
                fullWidth
                variant="contained"
                onClick={handleRequestOTP}
                disabled={loading}
                sx={{ py: 1.4, fontWeight: 700, borderRadius: '10px' }}
                startIcon={!loading && <MarkEmailReadIcon />}
              >
                {loading ? <CircularProgress size={22} color="inherit" /> : 'Send OTP'}
              </Button>
            </Box>
          )}

          {/* ── Step 2 ── */}
          {activeStep === 1 && (
            <Box>
              <Alert severity="info" sx={{ mb: 2.5 }}>
                We've sent a 6-digit OTP to <strong>{email}</strong>. Check your inbox.
              </Alert>
              <TextField
                fullWidth
                id="otp-input"
                label="Enter OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').substring(0, 6))}
                onKeyDown={(e) => e.key === 'Enter' && handleVerifyOTP()}
                size="small"
                inputProps={{ maxLength: 6, style: { fontSize: '1.4rem', letterSpacing: 8 } }}
                sx={{ mb: 3 }}
                placeholder="000000"
              />
              <Button
                fullWidth
                variant="contained"
                onClick={handleVerifyOTP}
                disabled={loading || otp.length !== 6}
                sx={{ py: 1.4, fontWeight: 700, borderRadius: '10px', mb: 1.5 }}
              >
                {loading ? <CircularProgress size={22} color="inherit" /> : 'Verify OTP'}
              </Button>
              <Button
                fullWidth
                variant="text"
                onClick={() => { setActiveStep(0); setOtp(''); setError(''); }}
              >
                Resend OTP
              </Button>
            </Box>
          )}

          {/* ── Step 3 ── */}
          {activeStep === 2 && (
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Choose a new secure password (minimum 6 characters).
              </Typography>
              <TextField
                fullWidth
                id="new-password"
                label="New Password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                size="small"
                autoComplete="new-password"
                inputProps={{ autoComplete: 'new-password' }}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                id="confirm-new-password"
                label="Confirm New Password"
                type="password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleResetPassword()}
                size="small"
                autoComplete="new-password"
                inputProps={{ autoComplete: 'new-password' }}
                sx={{ mb: 3 }}
              />
              <Button
                fullWidth
                variant="contained"
                onClick={handleResetPassword}
                disabled={loading}
                sx={{ py: 1.4, fontWeight: 700, borderRadius: '10px' }}
              >
                {loading ? <CircularProgress size={22} color="inherit" /> : 'Reset Password'}
              </Button>
            </Box>
          )}

          {/* Back to login */}
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ textAlign: 'center', mt: 3 }}
          >
            Remember your password?{' '}
            <Link
              component={RouterLink}
              to="/login"
              sx={{
                fontWeight: 700,
                color: theme.palette.primary.main,
                textDecoration: 'none',
                '&:hover': { opacity: 0.7 },
              }}
            >
              Sign In
            </Link>
          </Typography>
        </Card>
      </Box>
    </Box>
  );
};

export default ForgotPasswordPage;
