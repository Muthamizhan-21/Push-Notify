import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, LogOut } from 'lucide-react';
import { Background } from '../components/Layout/Background';
import { Container } from '../components/Layout/Container';
import { useAuth } from '../context/AuthContext';

export function ForbiddenPage() {
  const navigate = useNavigate();
  const { logout, isAuthenticated, isUser, isAdmin, isLoading } = useAuth();

  // Redirect authenticated users with proper roles
  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        navigate('/PushNotify/signin');
      } else if (isAdmin) {
        navigate('/PushNotify');
      } else if (isUser) {
        navigate('/PushNotify');
      }
    }
  }, [isLoading, isAuthenticated, isUser, isAdmin, navigate]);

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
          <div className="min-h-screen flex items-center justify-center">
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
    <Background>
      <Container>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-24 w-24 flex items-center justify-center rounded-full bg-red-100 dark:bg-red-900">
              <ShieldAlert className="h-12 w-12 text-red-600 dark:text-red-300" />
            </div>
            <h1 className="mt-6 text-3xl font-bold text-gray-900 dark:text-white">
              Access Denied
            </h1>
            <p className="mt-3 text-lg text-gray-600 dark:text-gray-300">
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
    </Background>
  );
}
