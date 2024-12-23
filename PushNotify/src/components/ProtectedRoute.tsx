import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

export function ProtectedRoute({ children, requireAdmin = false }: ProtectedRouteProps) {
  const { isAuthenticated, isAdmin, isUser } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/PushNotify/signin" replace />;
  }

  if (!isUser) {
    return <Navigate to="/PushNotify/forbidden" replace />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/PushNotify" replace />;
  }

  return <>{children}</>;
}
