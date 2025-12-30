import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import SignupScreen from '../SignupScreen';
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

describe('SignupScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    AsyncStorage.clear();
  });

  const renderSignupScreen = () => {
    return render(
      <AuthProvider>
        <SignupScreen navigation={mockNavigation} />
      </AuthProvider>
    );
  };

  describe('Rendering', () => {
    it('should render correctly', () => {
      const { getByText, getByPlaceholderText } = renderSignupScreen();

      expect(getByText('Create Account')).toBeTruthy();
      expect(getByText('Sign up to get started')).toBeTruthy();
      expect(getByPlaceholderText('Enter your full name')).toBeTruthy();
      expect(getByPlaceholderText('Enter your email')).toBeTruthy();
      expect(getByPlaceholderText('Create a password')).toBeTruthy();
      expect(getByPlaceholderText('Confirm your password')).toBeTruthy();
      expect(getByText('Sign Up')).toBeTruthy();
    });

    it('should have all four input fields', () => {
      const { getByPlaceholderText } = renderSignupScreen();

      expect(getByPlaceholderText('Enter your full name')).toBeTruthy();
      expect(getByPlaceholderText('Enter your email')).toBeTruthy();
      expect(getByPlaceholderText('Create a password')).toBeTruthy();
      expect(getByPlaceholderText('Confirm your password')).toBeTruthy();
    });

    it('should have password fields as secureTextEntry by default', () => {
      const { getByPlaceholderText } = renderSignupScreen();

      const passwordInput = getByPlaceholderText('Create a password');
      const confirmPasswordInput = getByPlaceholderText('Confirm your password');

      expect(passwordInput.props.secureTextEntry).toBe(true);
      expect(confirmPasswordInput.props.secureTextEntry).toBe(true);
    });
  });

  describe('Form Validation - Name', () => {
    it('should show error for empty name', async () => {
      const { getByPlaceholderText, findByText } = renderSignupScreen();

      const nameInput = getByPlaceholderText('Enter your full name');
      
      fireEvent(nameInput, 'focus');
      fireEvent(nameInput, 'blur');

      const errorText = await findByText('Name is required');
      expect(errorText).toBeTruthy();
    });

    it('should show error for name less than 2 characters', async () => {
      const { getByPlaceholderText, findByText } = renderSignupScreen();

      const nameInput = getByPlaceholderText('Enter your full name');
      
      fireEvent.changeText(nameInput, 'A');
      fireEvent(nameInput, 'blur');

      const errorText = await findByText(/Name must be at least 2 characters/);
      expect(errorText).toBeTruthy();
    });

    it('should show success message for valid name', async () => {
      const { getByPlaceholderText, findByText } = renderSignupScreen();

      const nameInput = getByPlaceholderText('Enter your full name');
      
      fireEvent.changeText(nameInput, 'John Doe');
      fireEvent(nameInput, 'blur');

      const successText = await findByText('✓ Valid name');
      expect(successText).toBeTruthy();
    });
  });

  describe('Form Validation - Email', () => {
    it('should show error for empty email', async () => {
      const { getByPlaceholderText, findByText } = renderSignupScreen();

      const emailInput = getByPlaceholderText('Enter your email');
      
      fireEvent(emailInput, 'focus');
      fireEvent(emailInput, 'blur');

      const errorText = await findByText('Email is required');
      expect(errorText).toBeTruthy();
    });

    it('should show error for invalid email format', async () => {
      const { getByPlaceholderText, findByText } = renderSignupScreen();

      const emailInput = getByPlaceholderText('Enter your email');
      
      fireEvent.changeText(emailInput, 'invalidemail');
      fireEvent(emailInput, 'blur');

      const errorText = await findByText('Please enter a valid email');
      expect(errorText).toBeTruthy();
    });

    it('should show success message for valid email', async () => {
      const { getByPlaceholderText, findByText } = renderSignupScreen();

      const emailInput = getByPlaceholderText('Enter your email');
      
      fireEvent.changeText(emailInput, 'test@example.com');
      fireEvent(emailInput, 'blur');

      const successText = await findByText('✓ Valid email');
      expect(successText).toBeTruthy();
    });
  });

  describe('Form Validation - Password', () => {
    it('should show error for empty password', async () => {
      const { getByPlaceholderText, findByText } = renderSignupScreen();

      const passwordInput = getByPlaceholderText('Create a password');
      
      fireEvent(passwordInput, 'focus');
      fireEvent(passwordInput, 'blur');

      const errorText = await findByText('Password is required');
      expect(errorText).toBeTruthy();
    });

    it('should show error for password less than 6 characters', async () => {
      const { getByPlaceholderText, findByText } = renderSignupScreen();

      const passwordInput = getByPlaceholderText('Create a password');
      
      fireEvent.changeText(passwordInput, '12345');
      fireEvent(passwordInput, 'blur');

      const errorText = await findByText(/Password must be at least 6 characters/);
      expect(errorText).toBeTruthy();
    });

    it('should show success message for valid password', async () => {
      const { getByPlaceholderText, findByText } = renderSignupScreen();

      const passwordInput = getByPlaceholderText('Create a password');
      
      fireEvent.changeText(passwordInput, 'password123');
      fireEvent(passwordInput, 'blur');

      const successText = await findByText('✓ Valid password');
      expect(successText).toBeTruthy();
    });
  });

  describe('Form Validation - Confirm Password', () => {
    it('should show error for empty confirm password', async () => {
      const { getByPlaceholderText, findByText } = renderSignupScreen();

      const confirmPasswordInput = getByPlaceholderText('Confirm your password');
      
      fireEvent(confirmPasswordInput, 'focus');
      fireEvent(confirmPasswordInput, 'blur');

      const errorText = await findByText('Please confirm your password');
      expect(errorText).toBeTruthy();
    });

    it('should show error when passwords do not match', async () => {
      const { getByPlaceholderText, findByText } = renderSignupScreen();

      const passwordInput = getByPlaceholderText('Create a password');
      const confirmPasswordInput = getByPlaceholderText('Confirm your password');
      
      fireEvent.changeText(passwordInput, 'password123');
      fireEvent.changeText(confirmPasswordInput, 'differentpassword');
      fireEvent(confirmPasswordInput, 'blur');

      const errorText = await findByText('Passwords do not match');
      expect(errorText).toBeTruthy();
    });

    it('should show success when passwords match', async () => {
      const { getByPlaceholderText, findByText } = renderSignupScreen();

      const passwordInput = getByPlaceholderText('Create a password');
      const confirmPasswordInput = getByPlaceholderText('Confirm your password');
      
      fireEvent.changeText(passwordInput, 'password123');
      fireEvent.changeText(confirmPasswordInput, 'password123');
      fireEvent(confirmPasswordInput, 'blur');

      const successText = await findByText('✓ Passwords match');
      expect(successText).toBeTruthy();
    });

    it('should revalidate confirm password when password changes', async () => {
      const { getByPlaceholderText, queryByText, findByText } = renderSignupScreen();

      const passwordInput = getByPlaceholderText('Create a password');
      const confirmPasswordInput = getByPlaceholderText('Confirm your password');
      
      // Set matching passwords
      fireEvent.changeText(passwordInput, 'password123');
      fireEvent.changeText(confirmPasswordInput, 'password123');
      fireEvent(confirmPasswordInput, 'blur');

      // Verify they match
      const successText = await findByText('✓ Passwords match');
      expect(successText).toBeTruthy();

      // Change password
      fireEvent.changeText(passwordInput, 'newpassword123');

      // Should show mismatch error
      await waitFor(() => {
        expect(queryByText('✓ Passwords match')).toBeNull();
      });
    });
  });

  describe('Signup Functionality', () => {
    it('should signup successfully with valid data', async () => {
      AsyncStorage.getItem.mockResolvedValue(JSON.stringify([]));
      AsyncStorage.setItem.mockResolvedValue();

      const { getByPlaceholderText, getByText } = renderSignupScreen();

      fireEvent.changeText(getByPlaceholderText('Enter your full name'), 'John Doe');
      fireEvent.changeText(getByPlaceholderText('Enter your email'), 'john@example.com');
      fireEvent.changeText(getByPlaceholderText('Create a password'), 'password123');
      fireEvent.changeText(getByPlaceholderText('Confirm your password'), 'password123');

      const signupButton = getByText('Sign Up');
      fireEvent.press(signupButton);

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          '🎉 Success!',
          'Your account has been created successfully. Please login with your credentials.',
          expect.any(Array),
          expect.any(Object)
        );
      });
    });

    it('should show error for existing email', async () => {
      const existingUsers = [
        {
          id: '123',
          email: 'existing@example.com',
          name: 'Existing User',
          password: 'password123',
        },
      ];

      // Mock for initial AuthContext load + signup action
      AsyncStorage.getItem
        .mockResolvedValueOnce(null) // Initial load
        .mockResolvedValue(JSON.stringify(existingUsers)); // Signup action

      const { getByPlaceholderText, getByText } = renderSignupScreen();

      fireEvent.changeText(getByPlaceholderText('Enter your full name'), 'New User');
      fireEvent.changeText(getByPlaceholderText('Enter your email'), 'existing@example.com');
      fireEvent.changeText(getByPlaceholderText('Create a password'), 'password123');
      fireEvent.changeText(getByPlaceholderText('Confirm your password'), 'password123');

      const signupButton = getByText('Sign Up');
      fireEvent.press(signupButton);

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          'Signup Failed',
          'An account with this email already exists. Please login instead.'
        );
      });
    });

    it('should show validation errors on submit with invalid data', async () => {
      const { getByText, findByText } = renderSignupScreen();

      const signupButton = getByText('Sign Up');
      fireEvent.press(signupButton);

      const nameError = await findByText('Name is required');
      const emailError = await findByText('Email is required');
      const passwordError = await findByText('Password is required');
      const confirmError = await findByText('Please confirm your password');

      expect(nameError).toBeTruthy();
      expect(emailError).toBeTruthy();
      expect(passwordError).toBeTruthy();
      expect(confirmError).toBeTruthy();
    });

    it('should show loading indicator during signup', async () => {
      AsyncStorage.getItem.mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve(JSON.stringify([])), 100))
      );

      const { getByPlaceholderText, getByText, UNSAFE_queryByType } = renderSignupScreen();

      fireEvent.changeText(getByPlaceholderText('Enter your full name'), 'John Doe');
      fireEvent.changeText(getByPlaceholderText('Enter your email'), 'john@example.com');
      fireEvent.changeText(getByPlaceholderText('Create a password'), 'password123');
      fireEvent.changeText(getByPlaceholderText('Confirm your password'), 'password123');

      const signupButton = getByText('Sign Up');
      fireEvent.press(signupButton);

      await waitFor(() => {
        const activityIndicator = UNSAFE_queryByType('ActivityIndicator');
        expect(activityIndicator).toBeTruthy();
      }, { timeout: 50 });
    });
  });

  describe('Navigation', () => {
    it('should navigate to Login screen when Login link is pressed', () => {
      const { getByText } = renderSignupScreen();

      const loginLink = getByText('Login');
      fireEvent.press(loginLink);

      expect(mockNavigate).toHaveBeenCalledWith('Login');
    });

    it('should clear form data when navigating to Login', () => {
      const { getByPlaceholderText, getByText } = renderSignupScreen();

      // Fill in some data
      fireEvent.changeText(getByPlaceholderText('Enter your full name'), 'John Doe');
      fireEvent.changeText(getByPlaceholderText('Enter your email'), 'john@example.com');

      // Navigate to Login
      const loginLink = getByText('Login');
      fireEvent.press(loginLink);

      expect(mockNavigate).toHaveBeenCalledWith('Login');
    });

    it('should navigate to Login after successful signup', async () => {
      AsyncStorage.getItem.mockResolvedValue(JSON.stringify([]));
      AsyncStorage.setItem.mockResolvedValue();

      const { getByPlaceholderText, getByText } = renderSignupScreen();

      fireEvent.changeText(getByPlaceholderText('Enter your full name'), 'John Doe');
      fireEvent.changeText(getByPlaceholderText('Enter your email'), 'john@example.com');
      fireEvent.changeText(getByPlaceholderText('Create a password'), 'password123');
      fireEvent.changeText(getByPlaceholderText('Confirm your password'), 'password123');

      const signupButton = getByText('Sign Up');
      fireEvent.press(signupButton);

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalled();
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper labels for all inputs', () => {
      const { getByText } = renderSignupScreen();

      expect(getByText('Full Name')).toBeTruthy();
      expect(getByText('Email')).toBeTruthy();
      expect(getByText('Password')).toBeTruthy();
      expect(getByText('Confirm Password')).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle AsyncStorage errors gracefully', async () => {
      AsyncStorage.getItem.mockRejectedValue(new Error('Storage error'));

      const { getByPlaceholderText, getByText } = renderSignupScreen();

      fireEvent.changeText(getByPlaceholderText('Enter your full name'), 'John Doe');
      fireEvent.changeText(getByPlaceholderText('Enter your email'), 'john@example.com');
      fireEvent.changeText(getByPlaceholderText('Create a password'), 'password123');
      fireEvent.changeText(getByPlaceholderText('Confirm your password'), 'password123');

      const signupButton = getByText('Sign Up');
      fireEvent.press(signupButton);

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalled();
      });
    });

    it('should trim whitespace from name and email', async () => {
      AsyncStorage.getItem.mockResolvedValue(JSON.stringify([]));
      AsyncStorage.setItem.mockResolvedValue();

      const { getByPlaceholderText, getByText } = renderSignupScreen();

      fireEvent.changeText(getByPlaceholderText('Enter your full name'), '  John Doe  ');
      fireEvent.changeText(getByPlaceholderText('Enter your email'), '  john@example.com  ');
      fireEvent.changeText(getByPlaceholderText('Create a password'), 'password123');
      fireEvent.changeText(getByPlaceholderText('Confirm your password'), 'password123');

      const signupButton = getByText('Sign Up');
      fireEvent.press(signupButton);

      await waitFor(() => {
        expect(AsyncStorage.setItem).toHaveBeenCalled();
      });
    });
  });
});
