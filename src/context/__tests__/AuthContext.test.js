import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthProvider, useAuth } from '../AuthContext';
import { Alert } from 'react-native';

// Test component to access auth context
const TestComponent = ({ onAuthChange }) => {
  const auth = useAuth();
  React.useEffect(() => {
    onAuthChange(auth);
  }, [auth, onAuthChange]);
  return null;
};

describe('AuthContext', () => {
  let authContext;

  beforeEach(() => {
    jest.clearAllMocks();
    AsyncStorage.clear();
  });

  const renderAuthProvider = () => {
    const onAuthChange = jest.fn((auth) => {
      authContext = auth;
    });

    render(
      <AuthProvider>
        <TestComponent onAuthChange={onAuthChange} />
      </AuthProvider>
    );
  };

  describe('Initial State', () => {
    it('should initialize with null user and loading state', () => {
      renderAuthProvider();
      expect(authContext.user).toBeNull();
      expect(authContext.isAuthenticated).toBe(false);
    });

    it('should load user session from AsyncStorage on mount', async () => {
      const mockUser = {
        id: '123',
        email: 'test@example.com',
        name: 'Test User',
        token: 'mock-token',
      };

      AsyncStorage.getItem.mockResolvedValueOnce(JSON.stringify(mockUser));

      renderAuthProvider();

      await waitFor(() => {
        expect(authContext.user).toEqual(mockUser);
        expect(authContext.isAuthenticated).toBe(true);
        expect(authContext.isLoading).toBe(false);
      });
    });
  });

  describe('Login', () => {
    it('should login successfully with valid credentials', async () => {
      const mockUsers = [
        {
          id: '123',
          email: 'test@example.com',
          name: 'Test User',
          password: 'password123',
        },
      ];

      // First call for initial load, second for login
      AsyncStorage.getItem.mockResolvedValueOnce(null);
      AsyncStorage.getItem.mockResolvedValueOnce(JSON.stringify(mockUsers));
      AsyncStorage.setItem.mockResolvedValueOnce();

      renderAuthProvider();

      await waitFor(() => expect(authContext.isLoading).toBe(false));

      const result = await authContext.login('test@example.com', 'password123');

      expect(result.success).toBe(true);
      
      await waitFor(() => {
        expect(authContext.user).toMatchObject({
          email: 'test@example.com',
          name: 'Test User',
        });
        expect(authContext.isAuthenticated).toBe(true);
      });
    });

    it('should fail login with incorrect password', async () => {
      const mockUsers = [
        {
          id: '123',
          email: 'test@example.com',
          name: 'Test User',
          password: 'password123',
        },
      ];

      // First call for initial load, second for login
      AsyncStorage.getItem.mockResolvedValueOnce(null);
      AsyncStorage.getItem.mockResolvedValueOnce(JSON.stringify(mockUsers));

      renderAuthProvider();
      await waitFor(() => expect(authContext.isLoading).toBe(false));

      const result = await authContext.login('test@example.com', 'wrongpassword');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Incorrect password. Please try again.');
      expect(authContext.user).toBeNull();
    });

    it('should fail login with non-existent email', async () => {
      // First call for initial load, second for login
      AsyncStorage.getItem.mockResolvedValueOnce(null);
      AsyncStorage.getItem.mockResolvedValueOnce(JSON.stringify([]));

      renderAuthProvider();
      await waitFor(() => expect(authContext.isLoading).toBe(false));

      const result = await authContext.login('nonexistent@example.com', 'password123');

      expect(result.success).toBe(false);
      expect(result.error).toBe('No account found with this email. Please sign up first.');
    });

    it('should validate email format', async () => {
      renderAuthProvider();
      await waitFor(() => expect(authContext.isLoading).toBe(false));

      const result = await authContext.login('invalid-email', 'password123');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid email format');
    });

    it('should validate password length', async () => {
      renderAuthProvider();
      await waitFor(() => expect(authContext.isLoading).toBe(false));

      const result = await authContext.login('test@example.com', '12345');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Password must be at least 6 characters');
    });

    it('should require email and password', async () => {
      renderAuthProvider();
      await waitFor(() => expect(authContext.isLoading).toBe(false));

      const result = await authContext.login('', '');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Email and password are required');
    });

    it('should normalize email to lowercase', async () => {
      const mockUsers = [
        {
          id: '123',
          email: 'test@example.com',
          name: 'Test User',
          password: 'password123',
        },
      ];

      // First call for initial load, second for login
      AsyncStorage.getItem.mockResolvedValueOnce(null);
      AsyncStorage.getItem.mockResolvedValueOnce(JSON.stringify(mockUsers));
      AsyncStorage.setItem.mockResolvedValueOnce();

      renderAuthProvider();
      await waitFor(() => expect(authContext.isLoading).toBe(false));

      const result = await authContext.login('TEST@EXAMPLE.COM', 'password123');

      expect(result.success).toBe(true);
    });
  });

  describe('Signup', () => {
    it('should signup successfully with valid data', async () => {
      // First call for initial load, second for signup check
      AsyncStorage.getItem.mockResolvedValueOnce(null);
      AsyncStorage.getItem.mockResolvedValueOnce(JSON.stringify([]));
      AsyncStorage.setItem.mockResolvedValue();

      renderAuthProvider();
      await waitFor(() => expect(authContext.isLoading).toBe(false));

      const result = await authContext.signup(
        'New User',
        'newuser@example.com',
        'password123',
        'password123'
      );

      expect(result.success).toBe(true);
      expect(authContext.user).toBeNull();
      expect(authContext.isAuthenticated).toBe(false);
    });

    it('should fail signup with existing email', async () => {
      const mockUsers = [
        {
          id: '123',
          email: 'existing@example.com',
          name: 'Existing User',
          password: 'password123',
        },
      ];

      // First call for initial load, second for signup check
      AsyncStorage.getItem.mockResolvedValueOnce(null);
      AsyncStorage.getItem.mockResolvedValueOnce(JSON.stringify(mockUsers));

      renderAuthProvider();
      await waitFor(() => expect(authContext.isLoading).toBe(false));

      const result = await authContext.signup(
        'New User',
        'existing@example.com',
        'password123',
        'password123'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('An account with this email already exists. Please login instead.');
    });

    it('should fail signup with mismatched passwords', async () => {
      renderAuthProvider();
      await waitFor(() => expect(authContext.isLoading).toBe(false));

      const result = await authContext.signup(
        'New User',
        'newuser@example.com',
        'password123',
        'differentpassword'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('Passwords do not match');
    });

    it('should validate name length', async () => {
      renderAuthProvider();
      await waitFor(() => expect(authContext.isLoading).toBe(false));

      const result = await authContext.signup(
        'A',
        'newuser@example.com',
        'password123',
        'password123'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBe('Name must be at least 2 characters');
    });

    it('should require all fields', async () => {
      renderAuthProvider();
      await waitFor(() => expect(authContext.isLoading).toBe(false));

      const result = await authContext.signup('', '', '', '');

      expect(result.success).toBe(false);
      expect(result.error).toBe('All fields are required');
    });
  });

  describe('Logout', () => {
    it('should logout successfully', async () => {
      const mockUser = {
        id: '123',
        email: 'test@example.com',
        name: 'Test User',
        token: 'mock-token',
      };

      AsyncStorage.getItem.mockResolvedValueOnce(JSON.stringify(mockUser));
      AsyncStorage.removeItem.mockResolvedValueOnce();

      renderAuthProvider();

      await waitFor(() => {
        expect(authContext.user).toEqual(mockUser);
        expect(authContext.isAuthenticated).toBe(true);
      });

      const result = await authContext.logout();

      await waitFor(() => {
        expect(authContext.user).toBeNull();
        expect(authContext.isAuthenticated).toBe(false);
      });

      expect(result.success).toBe(true);
      expect(AsyncStorage.removeItem).toHaveBeenCalledWith('user');
    });
  });
});
