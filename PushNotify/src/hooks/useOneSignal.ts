import { useState, useEffect, useCallback, useMemo } from 'react';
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

  // Memoized device type detection
  const deviceType = useMemo(() => {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
      ? 'Mobile'
      : 'PC';
  }, []);

  // Remove our custom OneSignalDB if it exists
  const cleanupCustomIndexedDB = useCallback(async () => {
    return new Promise<void>((resolve) => {
      const request = indexedDB.deleteDatabase('OneSignalDB');
      request.onsuccess = () => resolve();
      request.onerror = () => resolve(); // Resolve even if deletion fails
    });
  }, []);

  // Check device registration in OneSignal's IndexedDB
  const checkDeviceRegistration = useCallback(async (): Promise<{ isRegistered: boolean; deviceId?: string }> => {
    return new Promise((resolve) => {
      // Open with the existing version to prevent version mismatch
      const request = indexedDB.open('ONE_SIGNAL_SDK_DB');

      request.onsuccess = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        try {
          // Get all object store names
          const storeNames = Array.from(db.objectStoreNames);
          console.log('Available Object Stores:', storeNames);

          // Try multiple possible store names
          const possibleStores = ['subscriptions', 'onesignal_subscriptions', 'subscription'];
          
          const findValidSubscription = (storeName: string) => {
            return new Promise<{ isRegistered: boolean; deviceId?: string }>((storeResolve) => {
              try {
                const transaction = db.transaction([storeName], 'readonly');
                const store = transaction.objectStore(storeName);
                const getAllRequest = store.getAll();

                getAllRequest.onsuccess = () => {
                  console.log(`Subscriptions in ${storeName}:`, getAllRequest.result);

                  // Find the first subscription with a valid ID
                  const validSubscription = getAllRequest.result.find(
                    (subscription: any) => 
                      subscription.id || 
                      (subscription.data && subscription.data.id) ||
                      (subscription.deviceId)
                  );

                  if (validSubscription) {
                    const deviceId = 
                      validSubscription.id || 
                      (validSubscription.data && validSubscription.data.id) ||
                      validSubscription.deviceId;
                    
                    console.log(`Device ID from ${storeName}:`, deviceId);
                    console.log(`Full Subscription Object from ${storeName}:`, validSubscription);
                    
                    storeResolve({ 
                      isRegistered: !!deviceId, 
                      deviceId 
                    });
                  } else {
                    console.log(`No valid subscription found in ${storeName}`);
                    storeResolve({ isRegistered: false });
                  }
                };

                getAllRequest.onerror = () => {
                  console.error(`Error getting subscriptions from ${storeName}`);
                  storeResolve({ isRegistered: false });
                };
              } catch (err) {
                console.error(`Error accessing ${storeName}:`, err);
                storeResolve({ isRegistered: false });
              }
            });
          };

          // Try to find a valid subscription in any of the possible stores
          const checkStores = async () => {
            for (const storeName of possibleStores) {
              if (db.objectStoreNames.contains(storeName)) {
                const result = await findValidSubscription(storeName);
                if (result.isRegistered) {
                  resolve(result);
                  return;
                }
              }
            }
            // If no valid subscription found in any store
            resolve({ isRegistered: false });
          };

          checkStores();
        } catch (err) {
          console.error('Error processing IndexedDB:', err);
          resolve({ isRegistered: false });
        }
      };

      request.onerror = (event) => {
        console.error('Error opening IndexedDB:', event);
        resolve({ isRegistered: false });
      };

      request.onblocked = (event) => {
        console.error('IndexedDB access blocked:', event);
        resolve({ isRegistered: false });
      };
    });
  }, []);

  const registerDeviceWithBackend = useCallback(async (token: string) => {
    try {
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
  }, [userEmail, deviceType]);

  const checkSubscription = useCallback(async () => {
    if (!userEmail) return false;

    try {
      setIsLoading(true);
      setError(null);

      // Clean up our custom IndexedDB
      await cleanupCustomIndexedDB();

      // Check device registration in OneSignal's IndexedDB
      const { isRegistered, deviceId } = await checkDeviceRegistration();
      
      setIsSubscribed(isRegistered);
      return isRegistered;
    } catch (err) {
      console.error('Subscription check error:', err);
      setError(null); // Clear any error messages
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [userEmail, cleanupCustomIndexedDB, checkDeviceRegistration]);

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
