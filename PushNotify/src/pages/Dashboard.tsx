import React, { useState } from 'react';
import { Header } from '../components/Header';
import { TabBar } from '../components/TabBar';
import { NotificationsList } from '../components/NotificationsList';
import { Settings } from '../components/Settings';
import { Background } from '../components/Layout/Background';
import { Container } from '../components/Layout/Container';
import { ScrollableContent } from '../components/Layout/ScrollableContent';
import { useAuth } from '../context/AuthContext';

export function Dashboard() {
  const { isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('notifications');
  const [notifications] = useState([
    {
      id: '1',
      title: 'Welcome to PushNotify',
      message: 'Thank you for using PushNotify! Start by creating your first notification.',
      timestamp: new Date(),
      read: false
    }
  ]);

  const renderContent = () => {
    switch (activeTab) {
      case 'notifications':
        return <NotificationsList notifications={notifications} />;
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
