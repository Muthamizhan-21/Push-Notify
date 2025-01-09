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
      socketPort="8000"
      enableSocket={true}
      customHeaders={{
        'X-Frappe-CSRF-Token': document.cookie.split('csrf_token=')[1]?.split(';')[0] || ''
      }}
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
