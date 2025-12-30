import React, { useState, useRef, useCallback } from 'react';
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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useFocusEffect } from '@react-navigation/native';

const SignupScreen = ({ navigation }) => {
  // Form fields and loading state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  
  // Password visibility toggles
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Track which fields are focused
  const [isNameFocused, setIsNameFocused] = useState(false);
  const [isEmailFocused, setIsEmailFocused] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [isConfirmPasswordFocused, setIsConfirmPasswordFocused] = useState(false);
  
  // Track which fields have been touched to show validation errors
  const [touched, setTouched] = useState({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
  });

  const passwordInputRef = useRef(null);
  const confirmPasswordInputRef = useRef(null);
  const passwordScaleAnim = useRef(new Animated.Value(1)).current;
  const confirmPasswordScaleAnim = useRef(new Animated.Value(1)).current;

  const { signup } = useAuth();

  // Clean up form when user navigates away
  useFocusEffect(
    useCallback(() => {
      return () => {
        setName('');
        setEmail('');
        setPassword('');
        setConfirmPassword('');
        setErrors({});
        setTouched({ name: false, email: false, password: false, confirmPassword: false });
        setShowPassword(false);
        setShowConfirmPassword(false);
        setIsNameFocused(false);
        setIsEmailFocused(false);
        setIsPasswordFocused(false);
        setIsConfirmPasswordFocused(false);
      };
    }, [])
  );

  const validateName = useCallback((val) => {
    if (!val.trim()) return 'Name is required';
    if (val.trim().length < 2) return `Name must be at least 2 characters (${val.trim().length}/2)`;
    return null;
  }, []);

  const validateEmail = useCallback((val) => {
    if (!val.trim()) return 'Email is required';
    if (!/\S+@\S+\.\S+/.test(val)) return 'Please enter a valid email';
    return null;
  }, []);

  const validatePassword = useCallback((val) => {
    if (!val) return 'Password is required';
    if (val.length < 6) return `Password must be at least 6 characters (${val.length}/6)`;
    return null;
  }, []);

  const validateConfirmPassword = useCallback((val, pwd) => {
    if (!val) return 'Please confirm your password';
    if (pwd !== val) return 'Passwords do not match';
    return null;
  }, []);

  const handleNameChange = useCallback((text) => {
    setName(text);
    if (touched.name) {
      setErrors((p) => ({ ...p, name: validateName(text) }));
    }
  }, [touched.name, validateName]);

  const handleEmailChange = useCallback((text) => {
    setEmail(text);
    if (touched.email) setErrors((p) => ({ ...p, email: validateEmail(text) }));
  }, [touched.email, validateEmail]);

  const handlePasswordChange = useCallback((text) => {
    setPassword(text);
    if (touched.password) setErrors((p) => ({ ...p, password: validatePassword(text) }));
    if (touched.confirmPassword && confirmPassword) {
      setErrors((p) => ({ ...p, confirmPassword: validateConfirmPassword(confirmPassword, text) }));
    }
  }, [touched.password, touched.confirmPassword, confirmPassword, validatePassword, validateConfirmPassword]);

  const handleConfirmPasswordChange = useCallback((text) => {
    setConfirmPassword(text);
    if (touched.confirmPassword) setErrors((p) => ({ ...p, confirmPassword: validateConfirmPassword(text, password) }));
  }, [touched.confirmPassword, password, validateConfirmPassword]);

  const handleNameBlur = useCallback(() => {
    setIsNameFocused(false);
    setTouched((p) => ({ ...p, name: true }));
    setErrors((p) => ({ ...p, name: validateName(name) }));
  }, [name, validateName]);

  const handleEmailBlur = useCallback(() => {
    setIsEmailFocused(false);
    setTouched((p) => ({ ...p, email: true }));
    setErrors((p) => ({ ...p, email: validateEmail(email) }));
  }, [email, validateEmail]);

  const handlePasswordBlur = useCallback(() => {
    setIsPasswordFocused(false);
    setTouched((p) => ({ ...p, password: true }));
    setErrors((p) => ({ ...p, password: validatePassword(password) }));
  }, [password, validatePassword]);

  const handleConfirmPasswordBlur = useCallback(() => {
    setIsConfirmPasswordFocused(false);
    setTouched((p) => ({ ...p, confirmPassword: true }));
    setErrors((p) => ({ ...p, confirmPassword: validateConfirmPassword(confirmPassword, password) }));
  }, [confirmPassword, password, validateConfirmPassword]);

  const togglePasswordVisibility = useCallback((isConfirm = false) => {
    const anim = isConfirm ? confirmPasswordScaleAnim : passwordScaleAnim;
    Animated.sequence([
      Animated.timing(anim, { toValue: 0.8, duration: 100, useNativeDriver: true }),
      Animated.timing(anim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();

    if (isConfirm) {
      setShowConfirmPassword(!showConfirmPassword);
      confirmPasswordInputRef.current?.focus();
    } else {
      setShowPassword(!showPassword);
      passwordInputRef.current?.focus();
    }
  }, [showPassword, showConfirmPassword, passwordScaleAnim, confirmPasswordScaleAnim]);

  const validateForm = useCallback(() => {
    const nameErr = validateName(name);
    const emailErr = validateEmail(email);
    const passErr = validatePassword(password);
    const confirmErr = validateConfirmPassword(confirmPassword, password);

    setErrors({ name: nameErr, email: emailErr, password: passErr, confirmPassword: confirmErr });
    setTouched({ name: true, email: true, password: true, confirmPassword: true });

    return !nameErr && !emailErr && !passErr && !confirmErr;
  }, [name, email, password, confirmPassword, validateName, validateEmail, validatePassword, validateConfirmPassword]);

  const handleSignup = useCallback(async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    const result = await signup(name, email, password, confirmPassword);
    setIsLoading(false);

    if (result.success) {
      Alert.alert(
        '🎉 Success!',
        'Your account has been created successfully. Please login with your credentials.',
        [{ text: 'Go to Login', onPress: () => navigation.navigate('Login') }],
        { cancelable: false }
      );
    } else {
      Alert.alert('Signup Failed', result.error);
    }
  }, [validateForm, signup, name, email, password, confirmPassword, navigation]);

  const handleLoginPress = useCallback(() => {
    setErrors({});
    setTouched({ name: false, email: false, password: false, confirmPassword: false });
    navigation.navigate('Login');
  }, [navigation]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.headerContainer}>
          <View style={styles.logoContainer}>
            <Ionicons name="person-add" size={50} color="#007AFF" />
          </View>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Sign up to get started</Text>
        </View>

        <View style={styles.formContainer}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Full Name</Text>
            <View style={[
              styles.inputWrapper,
              isNameFocused && styles.inputWrapperFocused,
              errors.name && styles.inputWrapperError,
              !errors.name && touched.name && name.trim().length >= 2 && styles.inputWrapperValid
            ]}>
              <Ionicons name="person-outline" size={20} color={isNameFocused ? '#007AFF' : '#666'} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Enter your full name"
                placeholderTextColor="#999"
                value={name}
                onChangeText={handleNameChange}
                autoCapitalize="words"
                onFocus={() => setIsNameFocused(true)}
                onBlur={handleNameBlur}
              />
            </View>
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
            {!errors.name && touched.name && name.trim().length >= 2 && <Text style={styles.successText}>✓ Valid name</Text>}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email</Text>
            <View style={[
              styles.inputWrapper,
              isEmailFocused && styles.inputWrapperFocused,
              errors.email && styles.inputWrapperError,
              !errors.email && touched.email && email.trim() && styles.inputWrapperValid
            ]}>
              <Ionicons name="mail-outline" size={20} color={isEmailFocused ? '#007AFF' : '#666'} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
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
            {!errors.email && touched.email && email.trim() && <Text style={styles.successText}>✓ Valid email</Text>}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Password</Text>
            <View style={[
              styles.inputWrapper,
              isPasswordFocused && styles.inputWrapperFocused,
              errors.password && styles.inputWrapperError,
              !errors.password && touched.password && password.length >= 6 && styles.inputWrapperValid
            ]}>
              <Ionicons name="lock-closed-outline" size={20} color={isPasswordFocused ? '#007AFF' : '#666'} style={styles.inputIcon} />
              <TextInput
                ref={passwordInputRef}
                style={[styles.input, styles.passwordInput]}
                placeholder="Create a password"
                placeholderTextColor="#999"
                value={password}
                onChangeText={handlePasswordChange}
                secureTextEntry={!showPassword}
                onFocus={() => setIsPasswordFocused(true)}
                onBlur={handlePasswordBlur}
              />
              <Pressable
                onPress={() => togglePasswordVisibility(false)}
                style={({ pressed }) => [styles.toggleButton, pressed && styles.toggleButtonPressed]}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Animated.View style={{ transform: [{ scale: passwordScaleAnim }] }}>
                  <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={22} color={isPasswordFocused ? '#007AFF' : '#666'} />
                </Animated.View>
              </Pressable>
            </View>
            {password.length > 0 && <Text style={styles.visibilityHint}>{showPassword ? 'Password visible' : 'Tap eye icon to show'}</Text>}
            {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
            {!errors.password && touched.password && password.length >= 6 && <Text style={styles.successText}>✓ Valid password</Text>}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Confirm Password</Text>
            <View style={[
              styles.inputWrapper,
              isConfirmPasswordFocused && styles.inputWrapperFocused,
              errors.confirmPassword && styles.inputWrapperError,
              !errors.confirmPassword && touched.confirmPassword && confirmPassword && password === confirmPassword && styles.inputWrapperValid
            ]}>
              <Ionicons name="shield-checkmark-outline" size={20} color={isConfirmPasswordFocused ? '#007AFF' : '#666'} style={styles.inputIcon} />
              <TextInput
                ref={confirmPasswordInputRef}
                style={[styles.input, styles.passwordInput]}
                placeholder="Confirm your password"
                placeholderTextColor="#999"
                value={confirmPassword}
                onChangeText={handleConfirmPasswordChange}
                secureTextEntry={!showConfirmPassword}
                onFocus={() => setIsConfirmPasswordFocused(true)}
                onBlur={handleConfirmPasswordBlur}
              />
              <Pressable
                onPress={() => togglePasswordVisibility(true)}
                style={({ pressed }) => [styles.toggleButton, pressed && styles.toggleButtonPressed]}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Animated.View style={{ transform: [{ scale: confirmPasswordScaleAnim }] }}>
                  <Ionicons name={showConfirmPassword ? 'eye-off' : 'eye'} size={22} color={isConfirmPasswordFocused ? '#007AFF' : '#666'} />
                </Animated.View>
              </Pressable>
            </View>
            {confirmPassword.length > 0 && <Text style={styles.visibilityHint}>{showConfirmPassword ? 'Password visible' : 'Tap eye icon to show'}</Text>}
            {errors.confirmPassword && <Text style={styles.errorText}>{errors.confirmPassword}</Text>}
            {!errors.confirmPassword && touched.confirmPassword && confirmPassword && password === confirmPassword && <Text style={styles.successText}>✓ Passwords match</Text>}
          </View>

          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleSignup}
            disabled={isLoading}>
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <View style={styles.buttonContent}>
                <Text style={styles.buttonText}>Sign Up</Text>
                <Ionicons name="arrow-forward" size={20} color="#fff" />
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity onPress={handleLoginPress}>
              <Text style={styles.loginLink}>Login</Text>
            </TouchableOpacity>
          </View>
        </View>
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
    marginBottom: 30,
  },
  logoContainer: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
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
    borderWidth: 2,
    borderColor: '#e0e0e0',
    paddingHorizontal: 12,
  },
  inputWrapperFocused: {
    borderColor: '#007AFF',
    backgroundColor: '#fff',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  inputWrapperError: {
    borderColor: '#ff4444',
  },
  inputWrapperValid: {
    borderColor: '#34C759',
    backgroundColor: '#f0fff4',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 15,
    fontSize: 16,
    color: '#333',
  },
  passwordInput: {
    paddingRight: 10,
  },
  toggleButton: {
    padding: 8,
    borderRadius: 20,
  },
  toggleButtonPressed: {
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
  },
  visibilityHint: {
    fontSize: 11,
    color: '#888',
    marginTop: 4,
    marginLeft: 4,
  },
  errorText: {
    color: '#ff4444',
    fontSize: 12,
    marginTop: 5,
  },
  successText: {
    color: '#34C759',
    fontSize: 12,
    marginTop: 5,
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
    shadowOpacity: 0,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  loginText: {
    color: '#666',
    fontSize: 14,
  },
  loginLink: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default SignupScreen;
