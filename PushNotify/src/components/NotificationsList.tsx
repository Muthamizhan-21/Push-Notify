import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { useNotifications } from '../hooks/useNotifications';
import { ViewNotificationModal } from './Notification/ViewNotificationModal';
import { CreateNotificationModal } from './Notification/CreateNotificationModal';
import { useOneSignal } from '../hooks/useOneSignal';
import { useAuth } from '../context/AuthContext';
import { Notification } from '../types';
import { Spinner } from './ui/Spinner';

export function NotificationsList() {
  const { 
    notifications, 
    isLoading, 
    error, 
    hasMore, 
    fetchMoreNotifications 
  } = useNotifications();
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { isSubscribed, subscribe } = useOneSignal();
  const { isAdmin } = useAuth();

  // Prevent background scroll when modal is open
  useEffect(() => {
    if (isViewModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    // Cleanup on unmount
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isViewModalOpen]);

  const observer = useRef<IntersectionObserver>();
  const lastNotificationElementRef = useCallback((node: HTMLDivElement | null) => {
    if (isLoading) return;
    
    if (observer.current) observer.current.disconnect();
    
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        fetchMoreNotifications();
      }
    });
    
    if (node) observer.current.observe(node);
  }, [isLoading, hasMore, fetchMoreNotifications]);

  const handleCreateNotification = (data: { title: string; message: string; userIds: string[] }) => {
    // TODO: Implement notification creation logic
    console.log('Create notification:', data);
  };

  if (isLoading && notifications.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-red-500 p-4">
        Error loading notifications: {error}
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
              onClick={subscribe}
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
              notifications.map((notification, index) => (
                <div
                  key={`${notification.title}-${notification.creation}`}
                  ref={index === notifications.length - 1 ? lastNotificationElementRef : null}
                  onClick={() => {
                    setSelectedNotification(notification);
                    setIsViewModalOpen(true);
                  }}
                  className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow cursor-pointer hover:shadow-md transition-shadow relative group"
                >
                  <div className="flex justify-between items-center overflow-hidden">
                    <div className="flex-grow overflow-hidden">
                      <div className="whitespace-nowrap overflow-hidden">
                        <h3 className="
                          font-semibold text-gray-900 dark:text-white 
                          inline-block 
                          animate-marquee-slow
                          group-hover:animate-none
                        ">
                          {notification.title}
                        </h3>
                      </div>
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap ml-2">
                      {new Date(notification.creation).toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-1 overflow-hidden">
                    <div className="whitespace-nowrap overflow-hidden">
                      <p className="
                        text-gray-600 dark:text-gray-300 
                        inline-block 
                        animate-marquee-slow
                        group-hover:animate-none
                      ">
                        {notification.message}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
            {isLoading && (
              <div className="flex justify-center items-center py-4">
                <Spinner />
              </div>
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