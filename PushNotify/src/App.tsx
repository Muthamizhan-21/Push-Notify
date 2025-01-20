import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { FrappeProvider } from 'frappe-react-sdk';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { ForbiddenPage } from './pages/ForbiddenPage';
import { Dashboard } from './pages/Dashboard';
import { ToastContainer } from './components/Toast/ToastContainer';

export default function App() {
  return (
    <FrappeProvider 
      url={import.meta.env.VITE_FRAPPE_PATH ?? ''}
      socketPort={import.meta.env.VITE_SOCKET_PORT ?? '8000'}
      enableSocket={true}
    >
      <BrowserRouter>
        <ThemeProvider>
          <AuthProvider>
            <Routes>
              {/* Public Routes */}
              <Route path="/PushNotify/signin" element={<LoginPage />} />
              <Route path="/PushNotify/forbidden" element={<ForbiddenPage />} />
              
              {/* Dashboard Route */}
              <Route
                path="/PushNotify"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />

              {/* New Home Page Route */}
              <Route
                path="/app/new-home-page"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />

              {/* Redirect Routes */}
              <Route path="/" element={<Navigate to="/PushNotify" replace />} />
              <Route path="*" element={<Navigate to="/PushNotify/signin" replace />} />
            </Routes>
            <ToastContainer />
          </AuthProvider>
        </ThemeProvider>
      </BrowserRouter>
    </FrappeProvider>
  );
}
