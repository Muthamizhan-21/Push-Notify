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
import { initializeOneSignal } from '../utils/oneSignal';

export function Dashboard() {
  const { isAdmin, isUser, isLoading, isAuthenticated } = useAuth();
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

  // Initialize OneSignal
  useEffect(() => {
    initializeOneSignal().catch(console.error);
  }, []);

  // Handle authentication and role-based access
  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        navigate('/PushNotify/signin');
      } else if (!isUser) {
        navigate('/PushNotify/forbidden');
      }
    }
  }, [isLoading, isAuthenticated, isUser, navigate]);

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

  // Don't render anything if not authenticated or no proper role
  if (!isAuthenticated || !isUser) {
    return null;
  }

  const renderContent = () => {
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
      <TabBar activeTab={activeTab} onTabChange={setActiveTab} tabs={getTabs()} />
    </Background>
  );
}
