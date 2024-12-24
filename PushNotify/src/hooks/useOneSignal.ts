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
        const permission = await OneSignal.Notifications.permission;
        const isEnabled = await OneSignal.User.PushSubscription.optedIn;
        setIsSubscribed(permission === true && isEnabled === true);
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
      await OneSignal.Notifications.requestPermission();
      const isEnabled = await OneSignal.User.PushSubscription.optedIn;
      setIsSubscribed(isEnabled === true);
    } catch (err) {
      setError('Failed to subscribe to notifications');
      console.error('OneSignal subscription error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return { isSubscribed, isLoading, error, subscribe };
}
