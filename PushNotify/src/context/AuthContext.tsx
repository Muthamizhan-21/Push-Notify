import React, { createContext, useContext, useState } from 'react';
import { useFrappeAuth } from 'frappe-react-sdk';

interface AuthContextType {
  isAuthenticated: boolean;
  isAdmin: boolean;
  isUser: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isUser, setIsUser] = useState(false);
  const { login: frappeLogin, logout: frappeLogout, currentUser } = useFrappeAuth();

  const checkUserRole = async () => {
    try {
      const response = await fetch('/api/method/pushnotify.api.role.check');
      const data = await response.json();
      
      if (data.message) {
        if (data.message.is_admin === 1) {
          setIsAdmin(true);
          setIsUser(true);
        } else if (data.message.is_user === 1) {
          setIsUser(true);
          setIsAdmin(false);
        } else {
          setIsUser(false);
          setIsAdmin(false);
        }
      }
    } catch (error) {
      console.error('Error checking user role:', error);
      setIsUser(false);
      setIsAdmin(false);
    }
  };

  const login = async (username: string, password: string) => {
    try {
      await frappeLogin({ username, password });
      setIsAuthenticated(true);
      await checkUserRole();
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await frappeLogout();
      setIsAuthenticated(false);
      setIsAdmin(false);
      setIsUser(false);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, isAdmin, isUser, login, logout }}>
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
