import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import { TabBar } from '../components/TabBar';
import { NotificationsList } from '../components/NotificationsList';
import { Settings } from '../components/Settings';
import { Background } from '../components/Layout/Background';
import { Container } from '../components/Layout/Container';
import { ScrollableContent } from '../components/Layout/ScrollableContent';
import { useAuth } from '../context/AuthContext';
import { useOneSignal } from '../hooks/useOneSignal';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';

export function Dashboard() {
  const { isAdmin, isUser, isLoading: authLoading, isAuthenticated } = useAuth();
  const { 
    isSubscribed, 
    subscribe, 
    isLoading: oneSignalLoading, 
    error: oneSignalError 
  } = useOneSignal();
  const [activeTab, setActiveTab] = useState('notifications');
  const navigate = useNavigate();
  const [notifications] = useState([
    {
      id: '1',
      title: 'Welcome to PushNotify',
      message: 'Thank you for using PushNotify! Start by creating your first notification.',
      timestamp: new Date(),
      read: false
    }
  ]);

  // Render content based on active tab and user role
  const renderContent = useCallback(() => {
    // Admin users can access all tabs
    if (isAdmin) {
      switch (activeTab) {
        case 'notifications':
          return <NotificationsList notifications={notifications} />;
        case 'settings':
          return <Settings />;
        case 'users':
          return (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-gray-500 dark:text-gray-400">Users feature coming soon</p>
            </div>
          );
        case 'groups':
          return (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-gray-500 dark:text-gray-400">Groups feature coming soon</p>
            </div>
          );
        default:
          return null;
      }
    }

    // If device is not registered, show registration UI
    if (!isSubscribed) {
      return (
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="text-center space-y-4 max-w-md w-full">
            <h2 className="text-xl font-semibold">
              Enable Push Notifications
            </h2>
            <p className="text-gray-600 mb-4">
              Register your device to receive push notifications
            </p>
            <Button 
              onClick={subscribe} 
              disabled={oneSignalLoading}
              className="w-full"
            >
              {oneSignalLoading ? 'Registering...' : 'Register Device'}
            </Button>
            {oneSignalError && (
              <p className="text-red-500 mt-2">{oneSignalError}</p>
            )}
          </div>
        </div>
      );
    }

    // Non-admin users with registered device
    switch (activeTab) {
      case 'notifications':
        return <NotificationsList notifications={notifications} />;
      case 'settings':
        return <Settings />;
      default:
        return null;
    }
  }, [isAdmin, isSubscribed, activeTab, notifications, subscribe, oneSignalLoading, oneSignalError]);

  // Handle authentication and role-based access
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/PushNotify/signin');
    }
  }, [authLoading, isAuthenticated, navigate]);

  // Show loading state while checking authentication and roles
  if (authLoading || !isAuthenticated) {
    return (
      <Background>
        <Container>
          <div className="min-h-screen flex items-center justify-center">
            <Spinner />
          </div>
        </Container>
      </Background>
    );
  }

  // Redirect to forbidden page only after we've confirmed user has no access
  if (!isUser && !authLoading) {
    navigate('/PushNotify/forbidden');
    return null;
  }

  // Define available tabs based on user role
  const getTabs = useMemo(() => {
    const tabs = [
      { id: 'notifications', label: 'Notifications' },
      { id: 'settings', label: 'Settings' }
    ];

    if (isAdmin) {
      tabs.splice(1, 0, 
        { id: 'users', label: 'Users' },
        { id: 'groups', label: 'Groups' }
      );
    }

    return tabs;
  }, [isAdmin]);

  // Reset to notifications tab if current tab is admin-only and user is not admin
  useEffect(() => {
    if (!isAdmin && (activeTab === 'users' || activeTab === 'groups')) {
      setActiveTab('notifications');
    }
  }, [isAdmin, activeTab]);

  return (
    <Background>
      <Header />
      <main className="pt-16 pb-16 min-h-screen flex flex-col">
        <Container>
          <ScrollableContent>
            {renderContent()}
          </ScrollableContent>
        </Container>
      </main>
      <TabBar 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        tabs={getTabs} 
        disabled={!isSubscribed && !isAdmin}
      />
    </Background>
  );
}
