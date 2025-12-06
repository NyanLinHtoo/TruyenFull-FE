import React, { createContext, useEffect, useState, type ReactNode } from 'react';
import Cookies from 'js-cookie';
import { authApi } from '../api/endpoints/auth';
import type { UserResponse } from '../types/api/auth';
import { TOKEN_COOKIE_NAME, USER_COOKIE_NAME, COOKIE_OPTIONS } from '../utils/auth';
import { apiClient } from '../api';

interface AuthState {
  user: UserResponse | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

interface AuthContextType extends AuthState {
  login: (credentials: { username: string; password: string }) => Promise<boolean>;
  logout: () => void;
  register: (userData: { username: string; email: string; password: string; confirmPassword: string; agreeToTerms: boolean }) => Promise<boolean>;
  updateProfile: (profileData: { username?: string; email?: string; full_name?: string; avatar?: string }) => Promise<boolean>;
  clearError: () => void;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  // Clear all auth data
  const clearAuthData = () => {
    Cookies.remove(TOKEN_COOKIE_NAME);
    Cookies.remove(USER_COOKIE_NAME);
    Cookies.remove('info');
    
    // Also clear localStorage for backward compatibility
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    
    setAuthState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  };

  // Verify token validity
  const verifyToken = async () => {
    try {
      const response = await authApi.getme();
      if (response.success && response.data) {
        setAuthState(prev => ({
          ...prev,
          user: response.data,
          isAuthenticated: true,
        }));
      } else {
        clearAuthData();
      }
    } catch (error) {
      console.error('Token verification failed:', error);
      clearAuthData();
    }
  };

  // Initialize auth state from cookies
  const initializeAuth = async () => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }));
      
      // const token = Cookies.get(TOKEN_COOKIE_NAME);
      // const userData = Cookies.get(USER_COOKIE_NAME);
      const token = apiClient.getAuthToken();
      const userData = Cookies.get("info") || localStorage.getItem('user');

      
      if (token && userData) {
        try {
          const user = JSON.parse(userData);
          setAuthState(prev => ({
            ...prev,
            token,
            user,
            isAuthenticated: true,
            isLoading: false,
          }));
          
          // Verify token is still valid by calling /me endpoint
          await verifyToken();
        } catch (parseError) {
          console.error('Error parsing user data from cookie:', parseError);
          clearAuthData();
        }
      } else {
        setAuthState(prev => ({
          ...prev,
          isLoading: false,
        }));
      }
    } catch (error) {
      console.error('Error initializing auth:', error);
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Failed to initialize authentication',
      }));
    }
  };

  // Login function
  const login = async (credentials: { username: string; password: string }): Promise<boolean> => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await authApi.login(credentials);
      
      // Check if response has error property (actual API format)
      if ('error' in response) {
        throw new Error(response.error || 'Login failed');
      }
      
      // Response should be direct { token, user } format
      const { token, user } = response;
      
      if (token && user) {
        // Store in secure cookies  
        Cookies.set(TOKEN_COOKIE_NAME, token, COOKIE_OPTIONS);
        Cookies.set(USER_COOKIE_NAME, JSON.stringify(user), COOKIE_OPTIONS);
        Cookies.set("info", JSON.stringify(user));
        localStorage.setItem('authToken', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        setAuthState({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
        
        return true;
      } else {
        throw new Error('Invalid response data');
      }
    } catch (error) {
      console.error('Login error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
      return false;
    }
  };

  // Register function
  const register = async (userData: { 
    username: string; 
    email: string; 
    password: string; 
    confirmPassword: string; 
    agreeToTerms: boolean 
  }): Promise<boolean> => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await authApi.register(userData);
      
      // Check if response has error property (actual API format)
      if ('error' in response) {
        throw new Error(response.error || 'Registration failed');
      }
      
      // Response should be direct { token, user } format
      const { token, user } = response;
      
      if (token && user) {
        // Store in secure cookies
        Cookies.set(TOKEN_COOKIE_NAME, token, COOKIE_OPTIONS);
        Cookies.set(USER_COOKIE_NAME, JSON.stringify(user), COOKIE_OPTIONS);
        
        setAuthState({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
        
        return true;
      } else {
        throw new Error('Invalid response data');
      }
    } catch (error) {
      console.error('Registration error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
      return false;
    }
  };

  // Update profile function
  const updateProfile = async (profileData: { 
    username?: string; 
    email?: string; 
    full_name?: string; 
    avatar?: string 
  }): Promise<boolean> => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await authApi.updateProfile(profileData);
      
      if (response.success && response.data) {
        // Update user data in cookies and state
        const updatedUser = response.data;
        Cookies.set(USER_COOKIE_NAME, JSON.stringify(updatedUser), COOKIE_OPTIONS);
        
        setAuthState(prev => ({
          ...prev,
          user: updatedUser,
          isLoading: false,
        }));
        
        return true;
      } else {
        throw new Error(response.message || 'Profile update failed');
      }
    } catch (error) {
      console.error('Profile update error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Profile update failed';
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
      return false;
    }
  };

  // Logout function
  const logout = () => {
    clearAuthData();
  };

  // Clear error
  const clearError = () => {
    setAuthState(prev => ({ ...prev, error: null }));
  };

  // Refresh auth data
  const refreshAuth = async () => {
    if (authState.token) {
      await verifyToken();
    }
  };

  // Initialize on mount
  useEffect(() => {
    initializeAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const contextValue: AuthContextType = {
    ...authState,
    login,
    logout,
    register,
    updateProfile,
    clearError,
    refreshAuth,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
