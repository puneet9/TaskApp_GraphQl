import { useMutation } from '@apollo/client/react';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { LOGIN_MUTATION, REQUEST_PASSWORD_RESET, RESET_PASSWORD, SIGNUP_MUTATION } from '../graphql/queries';
import { AuthResponse, LoginInput } from '../types';

const LoginScreen: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const { login } = useAuth();
  const router = useRouter();
  const [showToast, setShowToast] = useState<string | null>(null);
  const [isSignupMode, setIsSignupMode] = useState(false);
  const fade = useRef(new Animated.Value(0)).current;
  const [forgotModalVisible, setForgotModalVisible] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [tokenModalVisible, setTokenModalVisible] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Show resolved endpoint and token presence on mount to help debug which endpoint
  // Debug mount alert removed for production polish

  const [loginMutation, { loading }] = useMutation<{ login: AuthResponse }, LoginInput>(LOGIN_MUTATION, {
    onCompleted: async (data: any) => {
      try {
        await login(data.login.token, data.login.user);
        // Navigate to home after saving auth state
        try {
          router.replace('/home');
        } catch (e) {
          // ignore navigation errors
        }
        // show a short inline toast instead of modal alert
        setShowToast('Login successful');
        setTimeout(() => setShowToast(null), 1400);
      } catch (error) {
        console.error('Login error:', error);
        setShowToast('Failed to save login data');
        setTimeout(() => setShowToast(null), 2000);
      }
    },
    onError: (error: unknown) => {
      console.error('GraphQL login error:', error);
      // Try to extract meaningful info from ApolloError
      const err: any = error;
      let message = 'Login failed';

      // Network-level error
      if (err?.networkError) {
        message = 'Network error — check your connection';
      } else if (Array.isArray(err?.graphQLErrors) && err.graphQLErrors.length > 0) {
        const first = err.graphQLErrors[0];
        if (first?.extensions?.code === 'BAD_USER_INPUT') {
          message = 'Invalid email or password';
        } else if (first?.message) {
          message = first.message;
        }
      } else if (err?.message) {
        message = err.message;
      }

      setShowToast(message);
      setTimeout(() => setShowToast(null), 2200);
    },
  });

  // Signup mutation
  const [signupMutation] = useMutation(SIGNUP_MUTATION, {
    onCompleted: async (data: any) => {
      try {
        await login(data.signup.token, data.signup.user);
        try {
          router.replace('/home');
        } catch (e) {
          // ignore
        }
      } catch (e) {
        setShowToast('Signup succeeded but failed to store credentials');
        setTimeout(() => setShowToast(null), 2000);
      }
    },
    onError: (error: unknown) => {
      console.error('Signup error:', error);
      setShowToast('Signup failed');
      setTimeout(() => setShowToast(null), 2000);
    },
  });

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (!email.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    try {
      await loginMutation({
        variables: { email: email.toLowerCase().trim(), password },
      });
    } catch (error) {
      // Error handled in onError callback
    }
  };

  // Demo credentials removed for production

  useEffect(() => {
    Animated.timing(fade, {
      toValue: 1,
      duration: 450,
      useNativeDriver: true,
    }).start();
  }, [fade]);

  const openForgotModal = () => {
    setForgotEmail('');
    setForgotModalVisible(true);
  };

  const sendForgotPassword = () => {
    if (!forgotEmail || !forgotEmail.includes('@')) {
      setShowToast('Please enter a valid email');
      setTimeout(() => setShowToast(null), 1600);
      return;
    }
    // Call the requestPasswordReset mutation
    requestReset({ variables: { email: forgotEmail.toLowerCase().trim() } });
  };

  const handleSignup = async () => {
    if (!name || !email || !password) {
      setShowToast('Please fill all signup fields');
      setTimeout(() => setShowToast(null), 1500);
      return;
    }

    try {
      await signupMutation({ variables: { name, email: email.toLowerCase().trim(), password } });
    } catch (e) {
      // handled in onError
    }
  };

  // GraphQL mutations for password reset
  const [requestReset] = useMutation(REQUEST_PASSWORD_RESET, {
    onCompleted: () => {
      setForgotModalVisible(false);
      setTokenModalVisible(true);
      setShowToast('Reset link (demo) requested — check logs');
      setTimeout(() => setShowToast(null), 2000);
    },
    onError: (err) => {
      console.error('requestReset error', err);
      setShowToast('Failed to request reset');
      setTimeout(() => setShowToast(null), 2000);
    },
  });

  const [resetPasswordMutation, { loading: resetLoading }] = useMutation(RESET_PASSWORD, {
    onCompleted: async (data: any) => {
      try {
        await login(data.resetPassword.token, data.resetPassword.user);
        try { router.replace('/home'); } catch (e) {}
        setShowToast('Password updated');
        setTimeout(() => setShowToast(null), 1400);
      } catch (e) {
        setShowToast('Password updated but failed to login');
        setTimeout(() => setShowToast(null), 2000);
      }
    },
    onError: (err) => {
      console.error('resetPassword error', err);
      setShowToast((err as any)?.message || 'Reset failed');
      setTimeout(() => setShowToast(null), 2000);
    },
  });

  const submitReset = async () => {
    if (!resetToken || !newPassword) {
      setShowToast('Please enter token and new password');
      setTimeout(() => setShowToast(null), 1600);
      return;
    }

    try {
      await resetPasswordMutation({ variables: { token: resetToken.trim(), newPassword } });
    } catch (e) {
      // handled by onError
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <Text style={styles.title}>Task Manager</Text>
        <Text style={styles.subtitle}>Login to manage your tasks</Text>

        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            editable={!loading}
          />

          <View style={styles.passwordRow}>
            <TextInput
              style={[styles.input, styles.passwordInput]}
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoComplete="password"
              editable={!loading}
            />
            <TouchableOpacity
              style={styles.passwordToggle}
              onPress={() => setShowPassword((s) => !s)}
              accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
            >
              <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={20} color="#666" />
            </TouchableOpacity>
          </View>

          {!isSignupMode ? (
            <>
              <TouchableOpacity
                style={[styles.loginButton, loading && styles.disabledButton]}
                onPress={handleLogin}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.loginButtonText}>Login</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[linkStyles.linkButton]}
                onPress={openForgotModal}
                disabled={loading}
              >
                <Text style={linkStyles.linkButtonText}>Forgot password?</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[linkStyles.linkButton, { marginTop: 8 }]}
                onPress={() => setIsSignupMode(true)}
                disabled={loading}
              >
                <Text style={linkStyles.linkButtonText}>Create an account</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TextInput
                style={styles.input}
                placeholder="Name"
                value={name}
                onChangeText={setName}
                editable={!loading}
              />
              <TouchableOpacity
                style={[styles.loginButton, loading && styles.disabledButton]}
                onPress={handleSignup}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.loginButtonText}>Sign Up</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.demoButton}
                onPress={() => setIsSignupMode(false)}
                disabled={loading}
              >
                <Text style={styles.demoButtonText}>Back to Login</Text>
              </TouchableOpacity>
            </>
          )}

          {/* production UI, no debug ping */}
        </View>

      </View>

      {/* Inline toast */}
      {showToast ? (
        <View style={toastStyles.toastContainer}>
          <Text style={toastStyles.toastText}>{showToast}</Text>
        </View>
      ) : null}

      {/* Forgot password modal */}
      <Modal visible={forgotModalVisible} transparent animationType="fade">
        <View style={modalStyles.overlay}>
          <View style={modalStyles.modalCard}>
            <Text style={modalStyles.modalTitle}>Reset Password</Text>
            <Text style={modalStyles.modalText}>Enter your email to receive a reset link.</Text>
            <TextInput
              placeholder="you@example.com"
              placeholderTextColor="#888"
              style={modalStyles.modalInput}
              value={forgotEmail}
              onChangeText={setForgotEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <View style={modalStyles.modalActions}>
              <TouchableOpacity onPress={() => setForgotModalVisible(false)} style={modalStyles.modalButton}>
                <Text style={modalStyles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={sendForgotPassword} style={[modalStyles.modalButton, modalStyles.primaryButton]}>
                <Text style={[modalStyles.modalButtonText, { color: '#fff' }]}>Send</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'left',
    marginBottom: 4,
    color: '#222',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'left',
    marginBottom: 24,
    color: '#666',
  },
  form: {
    marginBottom: 12,
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  input: {
    backgroundColor: '#f8f8f8',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    marginBottom: 12,
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  passwordInput: {
    flex: 1,
    marginBottom: 0,
  },
  passwordToggle: {
    marginLeft: 8,
    padding: 8,
  },
  loginButton: {
    backgroundColor: '#2563EB',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  disabledButton: {
    backgroundColor: '#999',
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  demoButton: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  demoButtonText: {
    color: '#007AFF',
    fontSize: 16,
    textDecorationLine: 'underline',
  },
  note: {
    fontSize: 12,
    textAlign: 'center',
    color: '#888',
    fontStyle: 'italic',
  },
});

export default LoginScreen;

const toastStyles = StyleSheet.create({
  toastContainer: {
    position: 'absolute',
    bottom: 30,
    left: 30,
    right: 30,
    backgroundColor: 'rgba(0,0,0,0.8)',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  toastText: {
    color: '#fff',
    fontSize: 14,
  },
});

const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    width: '90%',
    backgroundColor: '#1f2937',
    padding: 18,
    borderRadius: 12,
  },
  modalTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  modalText: {
    color: '#9CA3AF',
    marginBottom: 12,
  },
  modalInput: {
    backgroundColor: '#374151',
    color: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 12,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  modalButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginLeft: 8,
  },
  modalButtonText: {
    color: '#fff',
  },
  primaryButton: {
    backgroundColor: '#2563EB',
    borderRadius: 8,
  },
});

const linkStyles = StyleSheet.create({
  linkButton: {
    alignItems: 'center',
  },
  linkButtonText: {
    color: '#60A5FA',
    fontSize: 15,
  },
});
