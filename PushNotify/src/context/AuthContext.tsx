import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useFrappeAuth } from 'frappe-react-sdk';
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

  const checkUserRole = useCallback(async () => {
    try {
      const response = await fetch('/api/method/pushnotify.api.role.check', {
        credentials: 'include' // Ensure cookies are sent with the request
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch user role');
      }
      
      const data = await response.json();
      
      if (data.message) {
        const { is_admin, is_user, email, theme } = data.message;
        
        setIsAdmin(is_admin === 1);
        setIsUser(is_admin === 1 || is_user === 1);
        setUserEmail(email || null);

        // Update theme based on the response
        updateTheme(theme.toLowerCase() as Theme);
      }
    } catch (error) {
      console.error('Error checking user role:', error);
      setIsUser(false);
      setIsAdmin(false);
      setUserEmail(null);
    }
  }, [updateTheme]);

  // Check for existing session when component mounts
  useEffect(() => {
    const checkSession = async () => {
      try {
        // If currentUser exists, we have an active session
        if (currentUser) {
          setIsAuthenticated(true);
          await checkUserRole();
        } else {
          setIsAuthenticated(false);
          setIsAdmin(false);
          setIsUser(false);
          setUserEmail(null);
        }
      } catch (error) {
        console.error('Session check error:', error);
        setIsAuthenticated(false);
        setIsAdmin(false);
        setIsUser(false);
        setUserEmail(null);
      }
    };

    checkSession();
  }, [currentUser, checkUserRole]); 

  const login = async (username: string, password: string) => {
    try {
      await frappeLogin({ username, password });
      setIsAuthenticated(true);
      await checkUserRole();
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
      // Use frappeLogout from SDK which handles CSRF token automatically
      await frappeLogout();
      
      // Clear local auth state
      setIsAuthenticated(false);
      setIsAdmin(false);
      setIsUser(false);
      setUserEmail(null);
    } catch (error) {
      console.error('Logout error:', error);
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
