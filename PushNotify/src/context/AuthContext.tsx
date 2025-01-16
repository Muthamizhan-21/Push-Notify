import React, { createContext, useContext, useState, useEffect } from 'react';
import { useFrappeGetCall } from 'frappe-react-sdk';
import { useTheme } from './ThemeContext';
import type { Theme } from '../types';
import Auth from '../utils/Auth';

interface AuthContextType {
  isAuthenticated: boolean;
  isAdmin: boolean;
  isUser: boolean;
  isLoading: boolean;
  userEmail: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isUser, setIsUser] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const { updateTheme } = useTheme();

  // Only fetch role data when user is authenticated
  const { data: roleData, error: roleError } = useFrappeGetCall(
    'pushnotify.api.role.check',
    {},
    { 
      enabled: isAuthenticated,
      revalidateOnFocus: false,
      revalidateIfStale: false
    }
  );

  // Initialize auth session
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        Auth.initializeSession();
        const isValid = await Auth.checkSession();
        setIsAuthenticated(isValid);
      } catch (error) {
        console.error('Failed to initialize auth:', error);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Handle role data updates
  useEffect(() => {
    if (roleData?.message) {
      const { is_admin, is_user, email, theme } = roleData.message;
      setIsAdmin(is_admin === 1);
      setIsUser(is_admin === 1 || is_user === 1);
      setUserEmail(email || null);
      updateTheme(theme.toLowerCase() as Theme);
    }

    if (roleError) {
      console.error('Error checking user role:', roleError);
      // On role check error, mark as not authenticated to trigger signin redirect
      setIsAuthenticated(false);
      setIsUser(false);
      setIsAdmin(false);
      setUserEmail(null);
    }
  }, [roleData, roleError, updateTheme]);

  // Reset state when authentication changes
  useEffect(() => {
    if (!isAuthenticated) {
      setIsAdmin(false);
      setIsUser(false);
      setUserEmail(null);
    }
  }, [isAuthenticated]);

  const login = async (username: string, password: string) => {
    setIsLoading(true);
    try {
      await Auth.login({ username, password });
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Login error:', error);
      setIsAuthenticated(false);
      setIsAdmin(false);
      setIsUser(false);
      setUserEmail(null);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await Auth.logout();
      setIsAuthenticated(false);
      setIsAdmin(false);
      setIsUser(false);
      setUserEmail(null);
    } catch (error) {
      console.error('Logout error:', error);
      // Clear state even if logout fails
      setIsAuthenticated(false);
      setIsAdmin(false);
      setIsUser(false);
      setUserEmail(null);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider 
      value={{ 
        isAuthenticated, 
        isAdmin, 
        isUser, 
        isLoading, 
        userEmail, 
        login, 
        logout 
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
