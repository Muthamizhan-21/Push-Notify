import { useState, useEffect, useCallback, useRef } from 'react';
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
  const [hasCachedData, setHasCachedData] = useState(false);
  const initialLoad = useRef(true);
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

  // Trigger initial fetch when component mounts
  useEffect(() => {
    if (isAuthenticated && initialLoad.current) {
      initialLoad.current = false;
      mutate();
    }
  }, [isAuthenticated, mutate]);

  useEffect(() => {
    // Update loading state based on validation and authentication
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }
    
    // Only show loading if we have no cached data and are validating
    setIsLoading(isValidating && !hasCachedData && start === 0);
    setIsFetchingMore(isValidating && notifications.length > 0);
    
    // Track if we have cached data
    // Handle empty data case
    if (data?.message) {
      setHasCachedData(true);
      
      // If we have an empty response, mark as loaded
      if (!data.message.notifications?.length) {
        setIsLoading(false);
        setIsFetchingMore(false);
      }
    }

    // Don't update state if we're fetching more and have no new data
    if (isFetchingMore && !data?.message) {
      return;
    }

    if (data?.message && data.message.notifications?.length) {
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
        setIsLoading(false);
      }
    }
  }, [data, fetchError, start]);

  const fetchMoreNotifications = useCallback(() => {
    if (!hasMore || isLoading || isFetchingMore || !nextStart) return;
    
    setIsFetchingMore(true);
    setStart(nextStart);
  }, [hasMore, isLoading, isFetchingMore, nextStart]);

  const refreshNotifications = useCallback(() => {
    // Only refresh if we don't have cached data
    if (!hasCachedData) {
      setStart(0);
      setNextStart(null);
      setHasMore(true);
      setIsLoading(true);
      mutate();
    }
  }, [mutate, hasCachedData]);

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
