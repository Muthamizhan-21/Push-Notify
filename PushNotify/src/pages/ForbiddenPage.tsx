import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, LogOut } from 'lucide-react';
import { Background } from '../components/Layout/Background';
import { Container } from '../components/Layout/Container';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export function ForbiddenPage() {
  const navigate = useNavigate();
  const { logout, isAuthenticated, isUser, isAdmin, isLoading } = useAuth();
  const { updateTheme } = useTheme();

  // Redirect authenticated users with proper roles
  useEffect(() => {
    const originalTheme = localStorage.getItem('theme') || 'dark';
    updateTheme('dark');

    if (!isLoading) {
      if (!isAuthenticated) {
        navigate('/PushNotify/signin');
      } else if (isAdmin) {
        navigate('/PushNotify');
      } else if (isUser) {
        navigate('/PushNotify');
      }
    }

    return () => {
      updateTheme(originalTheme as 'light' | 'dark');
    };
  }, [isLoading, isAuthenticated, isUser, isAdmin, navigate, updateTheme]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/PushNotify/signin');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <Background>
        <Container>
          <div className="min-h-screen flex items-center justify-center bg-gray-900">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </Container>
      </Background>
    );
  }

  // Only show forbidden page to authenticated users without proper roles
  if (!isAuthenticated || isUser || isAdmin) {
    return null;
  }

  return (
    <div className={`min-h-screen w-full ${'bg-gray-900'}`}>
      <Container>
        <div className="min-h-screen flex items-center justify-center bg-gray-900">
          <div className="text-center">
            <div className="mx-auto h-24 w-24 flex items-center justify-center rounded-full bg-red-900">
              <ShieldAlert className="h-12 w-12 text-red-300" />
            </div>
            <h1 className="mt-6 text-3xl font-bold text-white">
              Access Denied
            </h1>
            <p className="mt-3 text-lg text-gray-300">
              You don't have permission to access this page
            </p>
            <button
              onClick={handleLogout}
              className="mt-8 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      </Container>
    </div>
  );
}
