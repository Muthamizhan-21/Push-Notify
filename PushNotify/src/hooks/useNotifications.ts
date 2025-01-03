import { useState, useEffect } from 'react';
import { useFrappeGetCall } from 'frappe-react-sdk';
import { Notification, NotificationResponse } from '../types';
import { useAuth } from '../context/AuthContext';

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [start, setStart] = useState(0);
  const { isAuthenticated } = useAuth();

  const { 
    data, 
    error: fetchError, 
    mutate 
  } = useFrappeGetCall<NotificationResponse>('pushnotify.api.notifications.get', {
    start: start,
    limit: 20
  }, {
    // Only fetch if authenticated
    enabled: isAuthenticated
  });

  useEffect(() => {
    if (data && data.message) {
      const fetchedNotifications = data.message.notifications || [];
      
      if (start === 0) {
        // First load or refresh
        setNotifications(fetchedNotifications);
      } else {
        // Append new notifications
        setNotifications(prev => [...prev, ...fetchedNotifications]);
      }
      
      setHasMore(data.message.has_more || false);
      setIsLoading(false);
      setError(null);
    }

    if (fetchError) {
      setError(fetchError.message);
      setIsLoading(false);
      setNotifications([]);
    }
  }, [data, fetchError, start]);

  const fetchMoreNotifications = () => {
    if (hasMore) {
      setStart(prev => prev + 20);
    }
  };

  const refreshNotifications = () => {
    setStart(0);
    mutate();
  };

  return {
    notifications,
    isLoading,
    error,
    hasMore,
    fetchMoreNotifications,
    refreshNotifications
  };
}
