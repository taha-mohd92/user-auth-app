import React, { createContext, useState, useContext, useEffect, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Context for managing authentication state across the app
const AuthContext = createContext({});
const USERS_KEY = 'registered_users';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUserSession();
  }, []);

  // Try to restore user session from storage when app starts
  const loadUserSession = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    } catch (err) {
      console.log('Failed to load session:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const getUsers = async () => {
    try {
      const data = await AsyncStorage.getItem(USERS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (err) {
      return [];
    }
  };

  const saveUser = async (userData) => {
    const users = await getUsers();
    users.push(userData);
    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
  };

  // Handle user login - validates credentials and creates session
  const login = async (email, password) => {
    try {
      if (!email || !password) {
        throw new Error('Email and password are required');
      }

      const normalizedEmail = email.toLowerCase().trim();

      if (!normalizedEmail.includes('@')) {
        throw new Error('Invalid email format');
      }

      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }

      const users = await getUsers();
      const existingUser = users.find((u) => u.email.toLowerCase() === normalizedEmail);

      if (!existingUser) {
        throw new Error('No account found with this email. Please sign up first.');
      }

      if (existingUser.password !== password) {
        throw new Error('Incorrect password. Please try again.');
      }

      const session = {
        id: existingUser.id,
        email: existingUser.email,
        name: existingUser.name,
        token: 'token-' + Date.now(),
      };

      await AsyncStorage.setItem('user', JSON.stringify(session));
      setUser(session);

      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // Handle user registration - validates input and stores new user
  const signup = async (name, email, password, confirmPassword) => {
    try {
      if (!name || !email || !password || !confirmPassword) {
        throw new Error('All fields are required');
      }

      if (name.trim().length < 2) {
        throw new Error('Name must be at least 2 characters');
      }

      const normalizedEmail = email.toLowerCase().trim();

      if (!normalizedEmail.includes('@')) {
        throw new Error('Invalid email format');
      }

      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }

      if (password !== confirmPassword) {
        throw new Error('Passwords do not match');
      }

      const users = await getUsers();
      const emailTaken = users.some((u) => u.email.toLowerCase() === normalizedEmail);

      if (emailTaken) {
        throw new Error('An account with this email already exists. Please login instead.');
      }

      const newUser = {
        id: Date.now().toString(),
        email: normalizedEmail,
        name: name.trim(),
        password: password,
        createdAt: new Date().toISOString(),
      };

      await saveUser(newUser);

      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('user');
      setUser(null);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // Memoize context value to prevent unnecessary re-renders
  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      login,
      signup,
      logout,
    }),
    [user, isLoading]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export default AuthContext;
