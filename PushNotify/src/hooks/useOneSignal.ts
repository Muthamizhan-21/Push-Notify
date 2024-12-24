import { useState, useEffect } from 'react';
import OneSignal from 'react-onesignal';

interface OneSignalHook {
  isSubscribed: boolean;
  isLoading: boolean;
  error: string | null;
  subscribe: () => Promise<void>;
}

export function useOneSignal(): OneSignalHook {
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkSubscription = async () => {
      try {
        setIsLoading(true);
        // Check if user is subscribed using OneSignal v2 API
        const pushSubscription = await OneSignal.User.PushSubscription.id;
        setIsSubscribed(!!pushSubscription);
      } catch (err) {
        setError('Failed to check notification subscription');
        console.error('OneSignal subscription check error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    checkSubscription();
  }, []);

  const subscribe = async () => {
    try {
      setIsLoading(true);
      // Request notification permission and register device using OneSignal v2 API
      await OneSignal.Notifications.requestPermission();
      const pushSubscription = await OneSignal.User.PushSubscription.id;
      setIsSubscribed(!!pushSubscription);
    } catch (err) {
      setError('Failed to subscribe to notifications');
      console.error('OneSignal subscription error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return { isSubscribed, isLoading, error, subscribe };
}
