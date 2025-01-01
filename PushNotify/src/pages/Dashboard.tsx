import React, { useState, useEffect } from 'react';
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

  const renderContent = () => {
    // If device is not registered, show registration UI in notifications tab
    if (!isSubscribed) {
      return (
        <div className="flex flex-col items-center justify-center p-4 space-y-4">
          <h2 className="text-xl font-semibold text-center">
            Enable Push Notifications
          </h2>
          <p className="text-center text-gray-600">
            Register your device to receive push notifications
          </p>
          <Button 
            onClick={subscribe} 
            disabled={oneSignalLoading}
            className="w-full max-w-xs"
          >
            {oneSignalLoading ? 'Registering...' : 'Register Device'}
          </Button>
          {oneSignalError && (
            <p className="text-red-500 text-center">{oneSignalError}</p>
          )}
        </div>
      );
    }

    // Normal tab rendering logic
    switch (activeTab) {
      case 'notifications':
        return <NotificationsList notifications={notifications} />;
      case 'users':
        if (!isAdmin) return null;
        return (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-gray-500 dark:text-gray-400">Users feature coming soon</p>
          </div>
        );
      case 'groups':
        if (!isAdmin) return null;
        return (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-gray-500 dark:text-gray-400">Groups feature coming soon</p>
          </div>
        );
      case 'settings':
        return <Settings />;
      default:
        return null;
    }
  };

  // Define available tabs based on user role
  const getTabs = () => {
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
  };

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
        tabs={getTabs()} 
        disabled={!isSubscribed}
      />
    </Background>
  );
}
