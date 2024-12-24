import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Notification } from '../types';
import { ViewNotificationModal } from './Notification/ViewNotificationModal';
import { CreateNotificationModal } from './Notification/CreateNotificationModal';
import { useOneSignal } from '../hooks/useOneSignal';
import { useAuth } from '../context/AuthContext';

interface NotificationsListProps {
  notifications: Notification[];
}

export function NotificationsList({ notifications }: NotificationsListProps) {
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { isSubscribed, isLoading } = useOneSignal();
  const { isAdmin } = useAuth();

  const handleCreateNotification = (data: { title: string; message: string; userIds: string[] }) => {
    // TODO: Implement notification creation logic
    console.log('Create notification:', data);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }


  return (
    <div className="flex-1 overflow-auto px-4 py-4">
      {!isSubscribed ? (
        <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
          <div className="max-w-sm w-full">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Welcome to PushNotify
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Register to receive important notifications and stay updated with the latest information
            </p>
            <button
              onClick={() => window.location.href = '/PushNotify/settings'}
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors w-full sm:w-auto text-base font-medium"
            >
              Register
            </button>
          </div>
        </div>
      ) : (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Notifications</h2>
            {isAdmin && (
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Create</span>
              </button>
            )}
          </div>
          
          <div className="space-y-4 max-w-3xl mx-auto">
            {notifications.length === 0 ? (
              <p className="text-center text-gray-500 dark:text-gray-400">No notifications yet</p>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  onClick={() => {
                    setSelectedNotification(notification);
                    setIsViewModalOpen(true);
                  }}
                  className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow cursor-pointer hover:shadow-md transition-shadow"
                >
                  <h3 className="font-semibold text-gray-900 dark:text-white">{notification.title}</h3>
                  <p className="text-gray-600 dark:text-gray-300 mt-1">{notification.message}</p>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {new Date(notification.timestamp).toLocaleString()}
                    </span>
                    {!notification.read && (
                      <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                        New
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <ViewNotificationModal
        notification={selectedNotification}
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          setSelectedNotification(null);
        }}
      />

      {isAdmin && (
        <CreateNotificationModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSubmit={handleCreateNotification}
        />
      )}
    </div>
  );
}
