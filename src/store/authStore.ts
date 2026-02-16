/**
 * Authentication Store (Zustand)
 */
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { login, logout, LoginRequest, User } from '../api/auth';
import { getErrorMessage } from '../utils/errorHandler';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  initialize: () => Promise<void>;
  updateUser: (user: User) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  login: async (credentials) => {
    try {
      const response = await login(credentials);

      // Check if response is valid
      if (!response || !response.data) {
        throw new Error('Invalid response from server');
      }

      // Extract token and user from response
      // API returns accessToken, not token
      const token = response.data.accessToken || response.data.token;
      const user = response.data.user;

      // Validate token before saving
      if (!token || token === 'undefined' || token === 'null' || typeof token !== 'string') {
        console.error('Invalid token:', token);
        throw new Error('Invalid token received from server. Please check your credentials.');
      }

      // Validate user
      if (!user || !user._id) {
        console.error('Invalid user:', user);
        throw new Error('Invalid user data received from server');
      }

      // Save to storage
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('user', JSON.stringify(user));

      // Update state
      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error: any) {
      set({ isLoading: false });

      // Use error handler utility for consistent error messages
      // but preserve the original error structure (code, response, etc.)
      const arabicMessage = getErrorMessage(error);

      // If error is an Error object, we can attach the Arabic message
      if (error instanceof Error) {
        (error as any).arabicMessage = arabicMessage;
      }

      throw error;
    }
  },

  logout: async () => {
    try {
      // Call logout API
      await logout();
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      // Clear storage
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');

      // Update state
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  initialize: async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userStr = await AsyncStorage.getItem('user');

      // Validate token before using
      if (token && token !== 'null' && token !== 'undefined' && userStr) {
        try {
          const user = JSON.parse(userStr);
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (parseError) {
          // Invalid user data, clear storage
          await AsyncStorage.removeItem('token');
          await AsyncStorage.removeItem('user');
          set({ isLoading: false });
        }
      } else {
        // Clean up invalid data
        if (token === 'null' || token === 'undefined' || !token) {
          await AsyncStorage.removeItem('token');
        }
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Initialize auth error:', error);
      // Clean up on error
      try {
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('user');
      } catch (cleanupError) {
        console.error('Cleanup error:', cleanupError);
      }
      set({ isLoading: false });
    }
  },

  updateUser: async (user: User) => {
    if (user) {
      await AsyncStorage.setItem('user', JSON.stringify(user));
      set({ user });
    }
  },
}));

