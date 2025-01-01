import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

export function ProtectedRoute({ children, requireAdmin = false }: ProtectedRouteProps) {
  const { isAuthenticated, isAdmin, isUser, isLoading } = useAuth();
  const [authChecked, setAuthChecked] = useState(false);
  const location = useLocation();

  useEffect(() => {
    // Simulate a slight delay to prevent immediate redirects
    const timer = setTimeout(() => {
      setAuthChecked(true);
    }, 100);

    return () => clearTimeout(timer);
  }, [isAuthenticated, isUser, isAdmin, isLoading]);

  // Prevent rendering until initial auth check is complete
  if (!authChecked || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Prioritize authentication checks
  if (!isAuthenticated) {
    return <Navigate to="/PushNotify/signin" state={{ from: location }} replace />;
  }

  // Check user role
  if (!isUser) {
    return <Navigate to="/PushNotify/forbidden" state={{ from: location }} replace />;
  }

  // Admin-specific route check
  if (requireAdmin && !isAdmin) {
    return <Navigate to="/PushNotify" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
