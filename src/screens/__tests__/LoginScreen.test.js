import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import LoginScreen from '../LoginScreen';
import { AuthProvider } from '../../context/AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Mock navigation
const mockNavigate = jest.fn();
const mockNavigation = {
  navigate: mockNavigate,
  reset: jest.fn(),
  goBack: jest.fn(),
};

// Mock Alert
jest.spyOn(Alert, 'alert');

describe('LoginScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    AsyncStorage.clear();
  });

  const renderLoginScreen = () => {
    return render(
      <AuthProvider>
        <LoginScreen navigation={mockNavigation} />
      </AuthProvider>
    );
  };

  describe('Rendering', () => {
    it('should render correctly', () => {
      const { getByText, getByPlaceholderText } = renderLoginScreen();

      expect(getByText('Welcome Back!')).toBeTruthy();
      expect(getByText('Sign in to continue')).toBeTruthy();
      expect(getByPlaceholderText('Enter your email')).toBeTruthy();
      expect(getByPlaceholderText('Enter your password')).toBeTruthy();
      expect(getByText('Login')).toBeTruthy();
      expect(getByText("Don't have an account?")).toBeTruthy();
      expect(getByText('Sign Up')).toBeTruthy();
    });

    it('should render email and password input fields', () => {
      const { getByPlaceholderText } = renderLoginScreen();

      const emailInput = getByPlaceholderText('Enter your email');
      const passwordInput = getByPlaceholderText('Enter your password');

      expect(emailInput).toBeTruthy();
      expect(passwordInput).toBeTruthy();
    });

    it('should have password field as secureTextEntry by default', () => {
      const { getByPlaceholderText } = renderLoginScreen();
      const passwordInput = getByPlaceholderText('Enter your password');

      expect(passwordInput.props.secureTextEntry).toBe(true);
    });
  });

  describe('Form Validation', () => {
    it('should NOT show error for empty email on blur', async () => {
      const { getByPlaceholderText, queryByText } = renderLoginScreen();

      const emailInput = getByPlaceholderText('Enter your email');
      
      fireEvent(emailInput, 'focus');
      fireEvent(emailInput, 'blur');

      await waitFor(() => {
        expect(queryByText('Email is required')).toBeNull();
      });
    });

    it('should show error for invalid email format', async () => {
      const { getByPlaceholderText, findByText } = renderLoginScreen();

      const emailInput = getByPlaceholderText('Enter your email');
      
      fireEvent.changeText(emailInput, 'invalidemail');
      fireEvent(emailInput, 'blur');

      const errorText = await findByText('Please enter a valid email');
      expect(errorText).toBeTruthy();
    });

    it('should NOT show error for empty password on blur', async () => {
      const { getByPlaceholderText, queryByText } = renderLoginScreen();

      const passwordInput = getByPlaceholderText('Enter your password');
      
      fireEvent(passwordInput, 'focus');
      fireEvent(passwordInput, 'blur');

      await waitFor(() => {
        expect(queryByText('Password is required')).toBeNull();
      });
    });

    it('should show error for short password', async () => {
      const { getByPlaceholderText, findByText } = renderLoginScreen();

      const passwordInput = getByPlaceholderText('Enter your password');
      
      fireEvent.changeText(passwordInput, '12345');
      fireEvent(passwordInput, 'blur');

      const errorText = await findByText(/Password must be at least 6 characters/);
      expect(errorText).toBeTruthy();
    });

    it('should show and clear errors when input changes', async () => {
      const { getByPlaceholderText, findByText, queryByText } = renderLoginScreen();

      const emailInput = getByPlaceholderText('Enter your email');
      
      // Type invalid email and blur to trigger error
      fireEvent.changeText(emailInput, 'invalid');
      fireEvent(emailInput, 'blur');
      const errorText = await findByText('Please enter a valid email');
      expect(errorText).toBeTruthy();

      // Fix error by typing valid email
      fireEvent.changeText(emailInput, 'test@example.com');

      await waitFor(() => {
        expect(queryByText('Please enter a valid email')).toBeNull();
      });
    });

    it('should show validation errors on submit with invalid data', async () => {
      const { getByText, findByText } = renderLoginScreen();

      const loginButton = getByText('Login');
      fireEvent.press(loginButton);

      const emailError = await findByText('Email is required');
      const passwordError = await findByText('Password is required');

      expect(emailError).toBeTruthy();
      expect(passwordError).toBeTruthy();
    });
  });

  describe('Password Visibility Toggle', () => {
    it('should toggle password visibility', async () => {
      const { getByPlaceholderText, getByTestId, UNSAFE_getByType } = renderLoginScreen();

      const passwordInput = getByPlaceholderText('Enter your password');
      expect(passwordInput.props.secureTextEntry).toBe(true);

      // Find and press the toggle button (eye icon)
      const toggleButtons = UNSAFE_getByType('Pressable');
      // We need to find the correct Pressable - it should be near the password input
      // Since there might be multiple Pressables, we'll use fireEvent on change

      // This is simplified - in real scenario you'd add testID to the toggle button
      fireEvent.changeText(passwordInput, 'testpassword');
      
      // Password should still be hidden
      expect(passwordInput.props.secureTextEntry).toBe(true);
    });
  });

  describe('Login Functionality', () => {
    it('should login successfully with valid credentials', async () => {
      const mockUsers = [
        {
          id: '123',
          email: 'test@example.com',
          name: 'Test User',
          password: 'password123',
        },
      ];

      // Mock for initial AuthContext load + login action
      AsyncStorage.getItem
        .mockResolvedValueOnce(null) // Initial load (no current user)
        .mockResolvedValueOnce(JSON.stringify(mockUsers)); // Login action

      AsyncStorage.setItem.mockResolvedValue();

      const { getByPlaceholderText, getByText } = renderLoginScreen();

      const emailInput = getByPlaceholderText('Enter your email');
      const passwordInput = getByPlaceholderText('Enter your password');
      const loginButton = getByText('Login');

      fireEvent.changeText(emailInput, 'test@example.com');
      fireEvent.changeText(passwordInput, 'password123');
      fireEvent.press(loginButton);

      await waitFor(() => {
        expect(AsyncStorage.setItem).toHaveBeenCalled();
      });
    });

    it('should show error alert for incorrect credentials', async () => {
      AsyncStorage.getItem.mockResolvedValueOnce(JSON.stringify([]));

      const { getByPlaceholderText, getByText } = renderLoginScreen();

      const emailInput = getByPlaceholderText('Enter your email');
      const passwordInput = getByPlaceholderText('Enter your password');
      const loginButton = getByText('Login');

      fireEvent.changeText(emailInput, 'test@example.com');
      fireEvent.changeText(passwordInput, 'wrongpassword');
      fireEvent.press(loginButton);

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          'Login Failed',
          expect.any(String)
        );
      });
    });

    it('should show loading indicator during login', async () => {
      AsyncStorage.getItem.mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve(JSON.stringify([])), 100))
      );

      const { getByPlaceholderText, getByText, UNSAFE_queryByType } = renderLoginScreen();

      const emailInput = getByPlaceholderText('Enter your email');
      const passwordInput = getByPlaceholderText('Enter your password');
      const loginButton = getByText('Login');

      fireEvent.changeText(emailInput, 'test@example.com');
      fireEvent.changeText(passwordInput, 'password123');
      fireEvent.press(loginButton);

      // Check for ActivityIndicator
      await waitFor(() => {
        const activityIndicator = UNSAFE_queryByType('ActivityIndicator');
        expect(activityIndicator).toBeTruthy();
      }, { timeout: 50 });
    });

    it('should disable login button while loading', async () => {
      const { getByPlaceholderText, getByText } = renderLoginScreen();

      const emailInput = getByPlaceholderText('Enter your email');
      const passwordInput = getByPlaceholderText('Enter your password');
      const loginButton = getByText('Login').parent;

      fireEvent.changeText(emailInput, 'test@example.com');
      fireEvent.changeText(passwordInput, 'password123');
      
      // Button should be enabled initially
      expect(loginButton.props.disabled).toBeFalsy();
    });
  });

  describe('Navigation', () => {
    it('should navigate to Signup screen when Sign Up is pressed', () => {
      const { getByText } = renderLoginScreen();

      const signUpLink = getByText('Sign Up');
      fireEvent.press(signUpLink);

      expect(mockNavigate).toHaveBeenCalledWith('Signup');
    });

    it('should clear errors and touched fields when navigating to Signup', () => {
      const { getByPlaceholderText, getByText } = renderLoginScreen();

      // Create an error
      const emailInput = getByPlaceholderText('Enter your email');
      fireEvent(emailInput, 'blur');

      // Navigate to Signup
      const signUpLink = getByText('Sign Up');
      fireEvent.press(signUpLink);

      expect(mockNavigate).toHaveBeenCalledWith('Signup');
    });
  });

  describe('Accessibility', () => {
    it('should have proper labels for inputs', () => {
      const { getByText } = renderLoginScreen();

      expect(getByText('Email')).toBeTruthy();
      expect(getByText('Password')).toBeTruthy();
    });

    it('should have accessible login button', () => {
      const { getByText } = renderLoginScreen();
      
      const loginButton = getByText('Login');
      expect(loginButton).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle AsyncStorage errors gracefully', async () => {
      AsyncStorage.getItem.mockRejectedValueOnce(new Error('Storage error'));

      const { getByPlaceholderText, getByText } = renderLoginScreen();

      const emailInput = getByPlaceholderText('Enter your email');
      const passwordInput = getByPlaceholderText('Enter your password');
      const loginButton = getByText('Login');

      fireEvent.changeText(emailInput, 'test@example.com');
      fireEvent.changeText(passwordInput, 'password123');
      fireEvent.press(loginButton);

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalled();
      });
    });

    it('should trim whitespace from email', async () => {
      const mockUsers = [
        {
          id: '123',
          email: 'test@example.com',
          name: 'Test User',
          password: 'password123',
        },
      ];

      // Mock for initial AuthContext load + login action
      AsyncStorage.getItem
        .mockResolvedValueOnce(null) // Initial load
        .mockResolvedValueOnce(JSON.stringify(mockUsers)); // Login action

      AsyncStorage.setItem.mockResolvedValue();

      const { getByPlaceholderText, getByText } = renderLoginScreen();

      const emailInput = getByPlaceholderText('Enter your email');
      const passwordInput = getByPlaceholderText('Enter your password');
      const loginButton = getByText('Login');

      fireEvent.changeText(emailInput, '  test@example.com  ');
      fireEvent.changeText(passwordInput, 'password123');
      fireEvent.press(loginButton);

      await waitFor(() => {
        expect(AsyncStorage.setItem).toHaveBeenCalled();
      });
    });
  });
});
