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

export default function RegisterScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const { registerUser, isLoading, clearError } = useAuthStore();

  const handleRegister = async () => {
    if (!email || !password || !confirmPassword || !firstName || !lastName) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    const result = await registerUser(email.trim(), password, firstName.trim(), lastName.trim());

    if (result.success && result.pending) {
      // Account created but needs admin approval — show pending screen
      setRegisteredEmail(email.trim());
      setRegistered(true);
    } else if (result.success) {
      // Should not happen for users, but handle gracefully
      navigation.navigate('Login');
    } else {
      Alert.alert('Registration Failed', result.message || 'Please try again');
    }
  };

  /* ── Pending approval screen ──────────────────────────────────────── */
  if (registered) {
    return (
      <View style={styles.pendingContainer}>
        <View style={styles.pendingIconWrap}>
          <MaterialCommunityIcons name="clock-outline" size={56} color="#6366f1" />
        </View>

        <Text style={styles.pendingTitle}>Almost there! ⏳</Text>
        <Text style={styles.pendingSubtitle}>
          Your account has been created and is pending admin approval.
        </Text>

        <View style={styles.infoBox}>
          <MaterialCommunityIcons name="email-check-outline" size={18} color="#6366f1" />
          <Text style={styles.infoBoxText}>
            You will receive an email at{' '}
            <Text style={styles.infoBoxEmail}>{registeredEmail}</Text>
            {' '}once approved.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.primaryButtonText}>Go to Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  /* ── Registration form ────────────────────────────────────────────── */
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join the Broadcast Platform</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.nameRow}>
            <View style={styles.nameField}>
              <TextInput
                label="First Name"
                value={firstName}
                onChangeText={setFirstName}
                placeholder="John"
                editable={!isLoading}
                style={styles.input}
                mode="outlined"
                outlineColor="#eee"
                activeOutlineColor="#6366f1"
              />
            </View>
            <View style={styles.nameField}>
              <TextInput
                label="Last Name"
                value={lastName}
                onChangeText={setLastName}
                placeholder="Doe"
                editable={!isLoading}
                style={styles.input}
                mode="outlined"
                outlineColor="#eee"
                activeOutlineColor="#6366f1"
              />
            </View>
          </View>

          <TextInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="your@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
            editable={!isLoading}
            style={styles.input}
            mode="outlined"
            outlineColor="#eee"
            activeOutlineColor="#6366f1"
          />

          <TextInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="At least 6 characters"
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
            label="Confirm Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Re-enter password"
            secureTextEntry={!showConfirm}
            right={
              <TextInput.Icon
                icon={showConfirm ? 'eye' : 'eye-off'}
                onPress={() => setShowConfirm(!showConfirm)}
              />
            }
            editable={!isLoading}
            style={styles.input}
            mode="outlined"
            outlineColor="#eee"
            activeOutlineColor="#6366f1"
          />

          <TouchableOpacity
            style={[styles.registerButton, isLoading && styles.disabled]}
            onPress={handleRegister}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.registerButtonText}>Create Account</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginLink}>Login here</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { flexGrow: 1, paddingHorizontal: 20, paddingVertical: 20 },
  header: { alignItems: 'center', marginBottom: 30 },
  title: { fontSize: 28, fontWeight: '800', color: '#000' },
  subtitle: { fontSize: 14, color: '#999', marginTop: 4 },
  form: { marginBottom: 30 },
  nameRow: { flexDirection: 'row', gap: 10 },
  nameField: { flex: 1 },
  input: { marginBottom: 12, backgroundColor: '#fff' },
  registerButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20
  },
  registerButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  disabled: { opacity: 0.6 },
  footer: { alignItems: 'center', marginTop: 20 },
  footerText: { fontSize: 14, color: '#666' },
  loginLink: { fontSize: 14, color: '#6366f1', fontWeight: '600', marginTop: 8 },

  // Pending approval styles
  pendingContainer: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28
  },
  pendingIconWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#ede9fe',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24
  },
  pendingTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#000',
    marginBottom: 10,
    textAlign: 'center'
  },
  pendingSubtitle: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#eff6ff',
    borderRadius: 10,
    padding: 14,
    gap: 10,
    marginBottom: 32,
    width: '100%'
  },
  infoBoxText: { flex: 1, fontSize: 13, color: '#374151', lineHeight: 20 },
  infoBoxEmail: { fontWeight: '700', color: '#6366f1' },
  primaryButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 10,
    alignItems: 'center',
    width: '100%'
  },
  primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' }
});
