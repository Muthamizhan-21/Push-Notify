import React, { createContext, useContext, useState, useEffect } from 'react';
import { useFrappeAuth, useFrappeGetCall, useFrappePostCall } from 'frappe-react-sdk';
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

interface LoginResponse {
  message: {
    home_page: string;
  };
}

interface LogoutResponse {
  message: 'ok';
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isUser, setIsUser] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  
  const { 
    login: frappeLogin, 
    logout: frappeLogout, 
    currentUser, 
    isLoading,
    isValidating 
  } = useFrappeAuth();

  // Custom Frappe API calls using SDK hooks
  const { call: loginCall } = useFrappePostCall<LoginResponse>('login');
  const { call: logoutCall } = useFrappePostCall<LogoutResponse>('logout');
  
  const { updateTheme } = useTheme();

  // Only fetch role data when user is authenticated
  const { data: roleData, error: roleError } = useFrappeGetCall(
    'pushnotify.api.role.check',
    {},
    { 
      enabled: !!currentUser,
      revalidateOnFocus: false,
      revalidateIfStale: false
    }
  );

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
      setIsUser(false);
      setIsAdmin(false);
      setUserEmail(null);
    }
  }, [roleData, roleError, updateTheme]);

  // Handle authentication state changes
  useEffect(() => {
    setIsAuthenticated(!!currentUser);
    if (!currentUser) {
      setIsAdmin(false);
      setIsUser(false);
      setUserEmail(null);
    }
  }, [currentUser]);

  const login = async (username: string, password: string) => {
    try {
      // First call Frappe's login endpoint
      await loginCall({
        usr: username,
        pwd: password
      });
      
      // Then use SDK's login to set up the session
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
      // First call Frappe's logout endpoint
      await logoutCall({});
      
      // Then use SDK's logout to clean up the session
      await frappeLogout();
      
      // Clear state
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
    }
  };

  return (
    <AuthContext.Provider 
      value={{ 
        isAuthenticated, 
        isAdmin, 
        isUser, 
        isLoading: isLoading || isValidating, 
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
