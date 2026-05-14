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
import { useAuthStore } from '../../store/authStore';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login, isLoading } = useAuthStore();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const result = await login(email.trim(), password);

    if (!result.success) {
      if (result.pending) {
        Alert.alert(
          'Account Pending ⏳',
          'Your account is awaiting admin approval. You will receive an email once approved.',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert('Login Failed', result.message || 'Invalid credentials');
      }
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Broadcast</Text>
          <Text style={styles.subtitle}>Platform</Text>
        </View>

        <View style={styles.form}>
          <TextInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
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
            placeholder="Enter password"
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

          {/* Forgot password link */}
          <TouchableOpacity
            style={styles.forgotPasswordLink}
            onPress={() => navigation.navigate('ForgotPassword')}
          >
            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.loginButton, isLoading && styles.disabled]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.loginButtonText}>Login</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.registerLink}>Register here</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    justifyContent: 'space-between',
    paddingVertical: 40
  },
  header: { alignItems: 'center', marginBottom: 40 },
  title: { fontSize: 36, fontWeight: '800', color: '#000' },
  subtitle: { fontSize: 16, color: '#999', marginTop: 5 },
  form: { marginBottom: 30 },
  input: { marginBottom: 12, backgroundColor: '#fff' },
  forgotPasswordLink: { alignSelf: 'flex-end', marginBottom: 8, marginTop: 2 },
  forgotPasswordText: { fontSize: 13, color: '#6366f1', fontWeight: '600' },
  loginButton: {
    backgroundColor: '#000',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10
  },
  loginButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  disabled: { opacity: 0.6 },
  footer: { alignItems: 'center', marginVertical: 20 },
  footerText: { fontSize: 14, color: '#666' },
  registerLink: { fontSize: 14, color: '#6366f1', fontWeight: '600', marginTop: 8 }
});
