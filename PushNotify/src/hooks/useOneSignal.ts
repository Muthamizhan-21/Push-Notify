import { useState, useEffect, useCallback } from 'react';
import OneSignal from 'react-onesignal';
import { useAuth } from '../context/AuthContext';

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
  const { userEmail } = useAuth();

  const registerDeviceWithBackend = async (token: string) => {
    try {
      const deviceType = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
        ? 'Mobile'
        : 'PC';

      const response = await fetch('/api/method/pushnotify.api.register.device', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_email: userEmail,
          device_type: deviceType,
          token: token
        })
      });

      const data = await response.json();
      if (data.message?.status !== 'success') {
        throw new Error(data.message?.message || 'Failed to register device');
      }
    } catch (err) {
      console.error('Failed to register device with backend:', err);
      throw err;
    }
  };

  const checkSubscription = useCallback(async () => {
    if (!userEmail) return;

    try {
      setIsLoading(true);
      setError(null);
      const pushSubscription = await OneSignal.User.PushSubscription.id;
      
      if (pushSubscription) {
        // Always ensure the user is logged in with their email
        await OneSignal.login(userEmail);
        
        // Try to register with backend if not already registered
        try {
          await registerDeviceWithBackend(pushSubscription);
        } catch (err) {
          // Ignore backend registration errors during check
          // This could happen if device is already registered
          console.log('Device might already be registered:', err);
        }
      }

      setIsSubscribed(!!pushSubscription);
    } catch (err) {
      setError('Failed to check notification subscription');
      console.error('OneSignal subscription check error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [userEmail]);

  useEffect(() => {
    if (userEmail) {
      checkSubscription();
    }
  }, [userEmail, checkSubscription]);

  const subscribe = async () => {
    if (!userEmail) {
      setError('User email not available');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      // Request notification permission and login user
      await OneSignal.Notifications.requestPermission();
      await OneSignal.login(userEmail);

      // Get subscription ID after permission and login
      const pushSubscription = await OneSignal.User.PushSubscription.id;
      if (!pushSubscription) {
        throw new Error('Failed to get push subscription ID');
      }

      // Register device with backend
      await registerDeviceWithBackend(pushSubscription);

      // Verify registration was successful
      await checkSubscription();
    } catch (err) {
      setError('Failed to subscribe to notifications');
      console.error('OneSignal subscription error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return { isSubscribed, isLoading, error, subscribe };
}
