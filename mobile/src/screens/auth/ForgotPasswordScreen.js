import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  ActivityIndicator,
  Text,
  Alert
} from 'react-native';
import { TextInput } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';

const STEPS = ['Email', 'OTP', 'New Password'];

export default function ForgotPasswordScreen({ navigation }) {
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [done, setDone] = useState(false);

  const { forgotPassword, verifyOTP, resetPassword, isLoading } = useAuthStore();

  /* ── Step 1: Send OTP ─────────────────────────────────────────────── */
  const handleSendOTP = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }
    const result = await forgotPassword(email.trim());
    if (result.success) {
      Alert.alert('OTP Sent', 'Check your email for the 6-digit OTP.', [
        { text: 'OK', onPress: () => setStep(1) }
      ]);
    } else {
      Alert.alert('Error', result.message || 'Failed to send OTP');
    }
  };

  /* ── Step 2: Verify OTP ──────────────────────────────────────────── */
  const handleVerifyOTP = async () => {
    if (!otp.trim() || otp.length !== 6) {
      Alert.alert('Error', 'Please enter the 6-digit OTP');
      return;
    }
    const result = await verifyOTP(email.trim(), otp.trim());
    if (result.success) {
      setResetToken(result.resetToken);
      setStep(2);
    } else {
      Alert.alert('Invalid OTP', result.message || 'OTP is incorrect or expired');
    }
  };

  /* ── Step 3: Reset Password ──────────────────────────────────────── */
  const handleResetPassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }
    const result = await resetPassword(resetToken, newPassword);
    if (result.success) {
      setDone(true);
    } else {
      Alert.alert('Error', result.message || 'Failed to reset password');
    }
  };

  /* ── Success screen ──────────────────────────────────────────────── */
  if (done) {
    return (
      <View style={styles.centeredContainer}>
        <View style={styles.successIconWrap}>
          <MaterialCommunityIcons name="check-circle-outline" size={64} color="#22c55e" />
        </View>
        <Text style={styles.successTitle}>Password Reset! ✅</Text>
        <Text style={styles.successSubtitle}>
          Your password has been changed. You can now log in with your new password.
        </Text>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.primaryButtonText}>Go to Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  /* ── Step indicators ─────────────────────────────────────────────── */
  const StepIndicator = () => (
    <View style={styles.stepIndicator}>
      {STEPS.map((label, i) => (
        <View key={i} style={styles.stepItem}>
          <View style={[styles.stepDot, i <= step && styles.stepDotActive]}>
            {i < step ? (
              <MaterialCommunityIcons name="check" size={12} color="#fff" />
            ) : (
              <Text style={[styles.stepDotText, i === step && { color: '#fff' }]}>{i + 1}</Text>
            )}
          </View>
          <Text style={[styles.stepLabel, i === step && styles.stepLabelActive]}>{label}</Text>
          {i < STEPS.length - 1 && (
            <View style={[styles.stepLine, i < step && styles.stepLineActive]} />
          )}
        </View>
      ))}
    </View>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <MaterialCommunityIcons name="lock-reset" size={28} color="#6366f1" />
          </View>
          <Text style={styles.title}>Forgot Password</Text>
          <Text style={styles.subtitle}>Reset in 3 quick steps</Text>
        </View>

        <StepIndicator />

        <View style={styles.card}>
          {/* ── Step 0: Email ── */}
          {step === 0 && (
            <View>
              <Text style={styles.stepTitle}>Enter your email</Text>
              <Text style={styles.stepDesc}>
                We'll send a one-time password to your registered email address.
              </Text>
              <TextInput
                label="Email Address"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!isLoading}
                style={styles.input}
                mode="outlined"
                outlineColor="#eee"
                activeOutlineColor="#6366f1"
              />
              <TouchableOpacity
                style={[styles.primaryButton, isLoading && styles.disabled]}
                onPress={handleSendOTP}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.primaryButtonText}>Send OTP</Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* ── Step 1: OTP ── */}
          {step === 1 && (
            <View>
              <Text style={styles.stepTitle}>Enter OTP</Text>
              <Text style={styles.stepDesc}>
                Check your email at{' '}
                <Text style={{ fontWeight: '700', color: '#6366f1' }}>{email}</Text>
              </Text>
              <TextInput
                label="6-digit OTP"
                value={otp}
                onChangeText={(v) => setOtp(v.replace(/\D/g, '').substring(0, 6))}
                keyboardType="numeric"
                maxLength={6}
                editable={!isLoading}
                style={[styles.input, styles.otpInput]}
                mode="outlined"
                outlineColor="#6366f1"
                activeOutlineColor="#6366f1"
              />
              <TouchableOpacity
                style={[styles.primaryButton, (isLoading || otp.length !== 6) && styles.disabled]}
                onPress={handleVerifyOTP}
                disabled={isLoading || otp.length !== 6}
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.primaryButtonText}>Verify OTP</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => { setStep(0); setOtp(''); }}
              >
                <Text style={styles.secondaryButtonText}>← Change Email / Resend OTP</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ── Step 2: New Password ── */}
          {step === 2 && (
            <View>
              <Text style={styles.stepTitle}>Set New Password</Text>
              <Text style={styles.stepDesc}>
                Choose a strong password (minimum 6 characters).
              </Text>
              <TextInput
                label="New Password"
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry={!showPassword}
                right={
                  <TextInput.Icon
                    icon={showPassword ? 'eye' : 'eye-off'}
                    onPress={() => setShowPassword(!showPassword)}
                  />
                }
                editable={!isLoading}
                style={styles.input}
                mode="outlined"
                outlineColor="#eee"
                activeOutlineColor="#6366f1"
              />
              <TextInput
                label="Confirm New Password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showPassword}
                editable={!isLoading}
                style={styles.input}
                mode="outlined"
                outlineColor="#eee"
                activeOutlineColor="#6366f1"
              />
              <TouchableOpacity
                style={[styles.primaryButton, isLoading && styles.disabled]}
                onPress={handleResetPassword}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.primaryButtonText}>Reset Password</Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={styles.backLink}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.backLinkText}>← Back to Login</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { flexGrow: 1, paddingHorizontal: 20, paddingVertical: 28 },
  centeredContainer: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28
  },
  header: { alignItems: 'center', marginBottom: 28 },
  headerIcon: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: '#ede9fe',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14
  },
  title: { fontSize: 24, fontWeight: '800', color: '#000' },
  subtitle: { fontSize: 14, color: '#999', marginTop: 4 },

  // Step indicator
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28
  },
  stepItem: { flexDirection: 'row', alignItems: 'center' },
  stepDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center'
  },
  stepDotActive: { backgroundColor: '#6366f1' },
  stepDotText: { fontSize: 11, fontWeight: '700', color: '#999' },
  stepLabel: { fontSize: 10, color: '#999', marginHorizontal: 6 },
  stepLabelActive: { color: '#6366f1', fontWeight: '700' },
  stepLine: { width: 20, height: 2, backgroundColor: '#f0f0f0', marginHorizontal: 2 },
  stepLineActive: { backgroundColor: '#6366f1' },

  // Card
  card: {
    backgroundColor: '#fafafa',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20
  },
  stepTitle: { fontSize: 17, fontWeight: '800', color: '#000', marginBottom: 6 },
  stepDesc: { fontSize: 13, color: '#666', marginBottom: 18, lineHeight: 20 },

  // Inputs
  input: { marginBottom: 14, backgroundColor: '#fff' },
  otpInput: { fontSize: 28, letterSpacing: 8, textAlign: 'center' },

  // Buttons
  primaryButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 4
  },
  primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  disabled: { opacity: 0.5 },
  secondaryButton: { alignItems: 'center', marginTop: 14 },
  secondaryButtonText: { color: '#6366f1', fontSize: 13, fontWeight: '600' },
  backLink: { alignItems: 'center', marginTop: 8 },
  backLinkText: { color: '#999', fontSize: 13, fontWeight: '500' },

  // Success
  successIconWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20
  },
  successTitle: { fontSize: 24, fontWeight: '800', color: '#000', marginBottom: 10 },
  successSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 28,
    lineHeight: 22
  }
});
