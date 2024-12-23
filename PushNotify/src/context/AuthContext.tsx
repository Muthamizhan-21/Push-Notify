import React, { createContext, useContext, useState, useEffect } from 'react';
import { useFrappeAuth } from 'frappe-react-sdk';

interface AuthContextType {
  isAuthenticated: boolean;
  isAdmin: boolean;
  isUser: boolean;
  isLoading: boolean;
  userEmail: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isUser, setIsUser] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const { login: frappeLogin, logout: frappeLogout, currentUser, isLoading } = useFrappeAuth();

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
        setUserEmail(data.message.email || null);
      }
    } catch (error) {
      console.error('Error checking user role:', error);
      setIsUser(false);
      setIsAdmin(false);
      setUserEmail(null);
    }
  };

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
  }, [currentUser]); // Re-run when currentUser changes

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
      setUserEmail(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, isAdmin, isUser, isLoading, userEmail, login, logout }}>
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
