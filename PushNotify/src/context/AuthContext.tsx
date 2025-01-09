import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useFrappeAuth, useFrappeGetCall } from 'frappe-react-sdk';
import { useTheme } from './ThemeContext';
import type { Theme } from '../types';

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
  const { login: frappeLogin, logout: frappeLogout, currentUser, isLoading } = useFrappeAuth();
  const { updateTheme } = useTheme();

  // Use SDK's method for role check
  const { data: roleData, error: roleError } = useFrappeGetCall('pushnotify.api.role.check', {}, 
    // Only fetch when user is authenticated
    { enabled: !!currentUser }
  );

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
      setIsUser(false);
      setIsAdmin(false);
      setUserEmail(null);
    }
  }, [roleData, roleError, updateTheme]);

  // Update authentication state based on currentUser
  useEffect(() => {
    if (currentUser) {
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
      setIsAdmin(false);
      setIsUser(false);
      setUserEmail(null);
    }
  }, [currentUser]);

  const login = async (username: string, password: string) => {
    try {
      await frappeLogin({ username, password });
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Login error:', error);
      setIsAuthenticated(false);
      setIsAdmin(false);
      setIsUser(false);
      setUserEmail(null);
      throw error;
    }
  };

  const logout = async () => {
    try {
      // Get CSRF token from meta tag
      const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
      
      if (!csrfToken) {
        throw new Error('CSRF token not found');
      }

      // First clear local auth state
      setIsAuthenticated(false);
      setIsAdmin(false);
      setIsUser(false);
      setUserEmail(null);

      // Create a new request with CSRF token
      const response = await fetch('/api/method/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Frappe-CSRF-Token': csrfToken
        },
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Logout failed');
      }

      // Call SDK logout to clear local state
      await frappeLogout();

      // Clear all cookies
      document.cookie.split(';').forEach(cookie => {
        document.cookie = cookie
          .replace(/^ +/, '')
          .replace(/=.*/, `=;expires=${new Date(0).toUTCString()};path=/`);
      });
    } catch (error) {
      console.error('Logout error:', error);
      // Clear cookies even if logout fails
      document.cookie.split(';').forEach(cookie => {
        document.cookie = cookie
          .replace(/^ +/, '')
          .replace(/=.*/, `=;expires=${new Date(0).toUTCString()};path=/`);
      });
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ 
      isAuthenticated, 
      isAdmin, 
      isUser, 
      isLoading, 
      userEmail, 
      login, 
      logout 
    }}>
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
