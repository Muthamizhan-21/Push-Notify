import { useState, useEffect, useCallback } from 'react';
import { useFrappeGetCall } from 'frappe-react-sdk';
import { Notification, NotificationResponse } from '../types';
import { useAuth } from '../context/AuthContext';

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [start, setStart] = useState(0);
  const [nextStart, setNextStart] = useState<number | null>(null);
  const { isAuthenticated } = useAuth();

  const { 
    data, 
    error: fetchError, 
    isValidating,
    mutate 
  } = useFrappeGetCall<NotificationResponse>(
    'pushnotify.api.notifications.get', 
    {
      start: start,
      limit: 20
    }
  );

  // Trigger initial fetch when component mounts with a deliberate delay
  useEffect(() => {
    if (isAuthenticated) {
      const delayTimer = setTimeout(() => {
        mutate();
      }, 1000);

      return () => clearTimeout(delayTimer);
    }
  }, [isAuthenticated, mutate]);

  useEffect(() => {
    // Update loading state based on validation and authentication
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }
    setIsLoading(isValidating && notifications.length === 0);
    setIsFetchingMore(isValidating && notifications.length > 0);

    if (data?.message) {
      const fetchedNotifications = data.message.notifications || [];
      
      if (start === 0) {
        // First load or refresh
        setNotifications(fetchedNotifications);
      } else {
        // Append new notifications, avoiding duplicates
        setNotifications(prev => {
          const newNotifications = fetchedNotifications.filter(
            newNotif => !prev.some(
              existingNotif => 
                existingNotif.title === newNotif.title && 
                existingNotif.creation === newNotif.creation
            )
          );
          return [...prev, ...newNotifications];
        });
      }
      
      setHasMore(data.message.has_more || false);
      setNextStart(data.message.next_start);
      setError(null);
    }

    if (fetchError) {
      setError(fetchError.message);
      if (start === 0) {
        setNotifications([]);
      }
    }
  }, [data, fetchError, start]);

  const fetchMoreNotifications = useCallback(() => {
    if (!hasMore || isLoading || isFetchingMore || !nextStart) return;
    
    setIsFetchingMore(true);
    setStart(nextStart);
  }, [hasMore, isLoading, isFetchingMore, nextStart]);

  const refreshNotifications = useCallback(() => {
    setStart(0);
    setNextStart(null);
    setHasMore(true);
    setIsLoading(true);
    mutate();
  }, [mutate]);

  return {
    notifications,
    isLoading,
    isFetchingMore,
    error,
    hasMore,
    fetchMoreNotifications,
    refreshNotifications
  };
}
