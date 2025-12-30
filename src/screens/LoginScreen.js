import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
  Animated,
  Pressable,
  Keyboard,
  TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

const LoginScreen = ({ navigation }) => {
  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  
  // Track field focus for styling
  const [isEmailFocused, setIsEmailFocused] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  
  // Track which fields have been touched for validation
  const [touched, setTouched] = useState({ email: false, password: false });

  const passwordInputRef = useRef(null);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const { login } = useAuth();

  const resetForm = useCallback(() => {
    setEmail('');
    setPassword('');
    setErrors({});
    setTouched({ email: false, password: false });
    setShowPassword(false);
    setIsEmailFocused(false);
    setIsPasswordFocused(false);
  }, []);

  // Keep the form clean when entering or leaving this screen without re-render loops
  useEffect(() => {
    if (!navigation?.addListener) return undefined;
    const unsubscribeFocus = navigation.addListener('focus', resetForm);
    const unsubscribeBlur = navigation.addListener('blur', resetForm);
    return () => {
      unsubscribeFocus?.();
      unsubscribeBlur?.();
    };
  }, [navigation, resetForm]);

  const validateEmail = useCallback((value) => {
    if (!value.trim()) return 'Email is required';
    if (!/\S+@\S+\.\S+/.test(value)) return 'Please enter a valid email';
    return null;
  }, []);

  const validatePassword = useCallback((value) => {
    if (!value) return 'Password is required';
    if (value.length < 6) return `Password must be at least 6 characters (${value.length}/6)`;
    return null;
  }, []);

  const handleEmailChange = (text) => {
    setEmail(text);
    // Show real-time validation after user has already seen an error
    if (touched.email) {
      setErrors((prev) => ({ ...prev, email: validateEmail(text) }));
    }
  };

  const handlePasswordChange = (text) => {
    setPassword(text);
    // Show real-time validation after user has already seen an error
    if (touched.password) {
      setErrors((prev) => ({ ...prev, password: validatePassword(text) }));
    }
  };

  const handleEmailBlur = () => {
    setIsEmailFocused(false);
    // Only show validation if user has typed something
    if (email.trim()) {
      setTouched((prev) => ({ ...prev, email: true }));
      setErrors((prev) => ({ ...prev, email: validateEmail(email) }));
    }
  };

  const handlePasswordBlur = () => {
    setIsPasswordFocused(false);
    // Only show validation if user has typed something
    if (password) {
      setTouched((prev) => ({ ...prev, password: true }));
      setErrors((prev) => ({ ...prev, password: validatePassword(password) }));
    }
  };

  const clearValidation = () => {
    setErrors({});
    setTouched({ email: false, password: false });
  };

  const validateForm = () => {
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    setErrors({ email: emailError, password: passwordError });
    setTouched({ email: true, password: true });
    return !emailError && !passwordError;
  };

  const togglePasswordVisibility = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.7, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
    setShowPassword(!showPassword);
    passwordInputRef.current?.focus();
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    const result = await login(email, password);
    setIsLoading(false);

    if (!result.success) {
      Alert.alert('Login Failed', result.error);
    }
  };

  const handleForgotPassword = () => {
    clearValidation();
    Alert.alert('Forgot Password', 'This feature is coming soon!');
  };

  const handleSignupPress = () => {
    clearValidation();
    navigation.navigate('Signup');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled">
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View>
        <View style={styles.headerContainer}>
          <View style={styles.logoContainer}>
            <Ionicons name="shield-checkmark" size={60} color="#007AFF" />
          </View>
          <Text style={styles.title}>Welcome Back!</Text>
          <Text style={styles.subtitle}>Sign in to continue</Text>
        </View>

        <View style={styles.formContainer}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email</Text>
            <View
              style={[
                styles.inputWrapper,
                isEmailFocused && styles.inputWrapperFocused,
                errors.email && styles.inputWrapperError,
              ]}>
              <View style={styles.prefixIcon}>
                <Ionicons
                  name="mail-outline"
                  size={20}
                  color={isEmailFocused ? '#007AFF' : '#999'}
                />
              </View>
              <TextInput
                style={styles.textInput}
                placeholder="Enter your email"
                placeholderTextColor="#999"
                value={email}
                onChangeText={handleEmailChange}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                onFocus={() => setIsEmailFocused(true)}
                onBlur={handleEmailBlur}
              />
            </View>
            {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Password</Text>
            <View
              style={[
                styles.inputWrapper,
                isPasswordFocused && styles.inputWrapperFocused,
                errors.password && styles.inputWrapperError,
              ]}>
              <View style={styles.prefixIcon}>
                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color={isPasswordFocused ? '#007AFF' : '#999'}
                />
              </View>
              <TextInput
                ref={passwordInputRef}
                style={styles.textInput}
                placeholder="Enter your password"
                placeholderTextColor="#999"
                value={password}
                onChangeText={handlePasswordChange}
                secureTextEntry={!showPassword}
                onFocus={() => setIsPasswordFocused(true)}
                onBlur={handlePasswordBlur}
                autoCapitalize="none"
              />
              <Pressable
                onPress={togglePasswordVisibility}
                style={({ pressed }) => [
                  styles.toggleButton,
                  pressed && styles.toggleButtonPressed,
                ]}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={22}
                    color={isPasswordFocused ? '#007AFF' : '#666'}
                  />
                </Animated.View>
              </Pressable>
            </View>
            {password.length > 0 && (
              <Text style={styles.visibilityHint}>
                {showPassword ? '🔓 Password visible' : '🔒 Password hidden'}
              </Text>
            )}
            {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
          </View>

          <TouchableOpacity style={styles.forgotPassword} onPress={handleForgotPassword}>
            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, (isLoading || !email.trim() || !password) && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={isLoading || !email.trim() || !password}
            activeOpacity={0.8}>
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <View style={styles.buttonContent}>
                <Text style={styles.buttonText}>Login</Text>
                <Ionicons name="arrow-forward" size={20} color="#fff" style={styles.buttonIcon} />
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.signupContainer}>
            <Text style={styles.signupText}>Don't have an account? </Text>
            <TouchableOpacity onPress={handleSignupPress}>
              <Text style={styles.signupLink}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
        </View>
        </TouchableWithoutFeedback>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E8F4FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  formContainer: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#e0e0e0',
    paddingHorizontal: 12,
    height: 52,
  },
  inputWrapperFocused: {
    borderColor: '#007AFF',
    backgroundColor: '#fff',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  inputWrapperError: {
    borderColor: '#ff4444',
    backgroundColor: '#fff5f5',
  },
  prefixIcon: {
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    paddingVertical: 12,
  },
  toggleButton: {
    padding: 8,
    marginLeft: 4,
    borderRadius: 8,
  },
  toggleButtonPressed: {
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
  },
  visibilityHint: {
    fontSize: 11,
    color: '#888',
    marginTop: 6,
    marginLeft: 4,
  },
  errorText: {
    color: '#ff4444',
    fontSize: 12,
    marginTop: 6,
    marginLeft: 4,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 16,
    marginTop: -8,
  },
  forgotPasswordText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '500',
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  buttonIcon: {
    marginLeft: 8,
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  signupText: {
    color: '#666',
    fontSize: 14,
  },
  signupLink: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default LoginScreen;
