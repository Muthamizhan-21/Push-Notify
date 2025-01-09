import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import { TabBar } from '../components/TabBar';
import { NotificationsList } from '../components/NotificationsList';
import { Settings } from '../components/Settings';
import { UsersPage } from './UsersPage';
import { GroupsPage } from './GroupsPage';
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

  // Render content based on active tab and user role
  const renderContent = useCallback(() => {
    // If device is not registered, show registration UI for ALL users
    if (!isSubscribed) {
      return (
        <div className="fixed inset-0 z-50 bg-white dark:bg-gray-900 flex items-center justify-center p-4">
          <div className="text-center space-y-6 max-w-md w-full">
            <div className="bg-blue-100 dark:bg-blue-900 p-6 rounded-xl shadow-lg">
              <h2 className="text-2xl font-bold text-blue-800 dark:text-blue-200 mb-4">
                Enable Push Notifications
              </h2>
              <p className="text-gray-700 dark:text-gray-300 mb-6">
                Register your device to receive push notifications and access all features of the app
              </p>
              <Button 
                onClick={subscribe} 
                disabled={oneSignalLoading}
                className="w-full py-3 text-base"
              >
                {oneSignalLoading ? 'Registering...' : 'Register Device'}
              </Button>
              {oneSignalError && (
                <p className="text-red-500 mt-4">{oneSignalError}</p>
              )}
            </div>
          </div>
        </div>
      );
    }

    // Users with registered device
    switch (activeTab) {
      case 'notifications':
        return <NotificationsList />;
      case 'settings':
        return <Settings />;
      case 'users':
        return isAdmin ? <UsersPage /> : null;
      case 'groups':
        return isAdmin ? <GroupsPage /> : null;
      default:
        return null;
    }
  }, [isAdmin, isSubscribed, activeTab, subscribe, oneSignalLoading, oneSignalError]);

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
        disabled={!isSubscribed}
        isSubscribed={isSubscribed}
      />
    </Background>
  );
}
