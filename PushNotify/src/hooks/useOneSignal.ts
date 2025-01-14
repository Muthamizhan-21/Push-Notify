import { useState, useEffect, useCallback, useMemo } from 'react';
import OneSignal from 'react-onesignal';
import { useAuth } from '../context/AuthContext';
import { frappePost } from '../utils/api';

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

  // Memoized device type detection with detailed info
  const deviceInfo = useMemo(() => {
    const ua = navigator.userAgent;
    let os = 'Unknown';
    let type = 'PC';
    let browser = 'Unknown';

    // Detect OS
    if (/Android/i.test(ua)) {
      os = 'Android';
      type = 'Mobile';
    } else if (/iPhone|iPad|iPod/i.test(ua)) {
      os = 'iOS';
      type = 'Mobile';
    } else if (/Windows/i.test(ua)) {
      os = 'Windows';
    } else if (/Mac/i.test(ua)) {
      os = 'Mac';
    } else if (/Linux/i.test(ua)) {
      os = 'Linux';
    }

    // Detect Browser
    if (/Chrome/i.test(ua) && !/Edge/i.test(ua)) {
      browser = 'Chrome';
    } else if (/Firefox/i.test(ua)) {
      browser = 'Firefox';
    } else if (/Safari/i.test(ua)) {
      browser = 'Safari';
    } else if (/Edge/i.test(ua)) {
      browser = 'Edge';
    } else if (/Opera|OPR/i.test(ua)) {
      browser = 'Opera';
    }

    return {
      os,
      type,
      browser,
      fullInfo: `${os} - ${type} - ${browser}`
    };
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
      const response = await frappePost('pushnotify.api.register.device', {
        user_email: userEmail,
        device_type: deviceInfo.fullInfo,
        token: token
      });

      if (response?.message?.status !== 'success') {
        throw new Error(response?.message?.message || 'Failed to register device');
      }
    } catch (err) {
      console.error('Failed to register device with backend:', err);
      throw err;
    }
  }, [userEmail, deviceInfo]);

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

      // Check if it's iOS Safari
      const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
      const isSafari = /Safari/i.test(navigator.userAgent) && !/Chrome/i.test(navigator.userAgent);
      
      if (isIOS && isSafari) {
        // For iOS Safari, we need to show PWA instructions
        setError('iOS requires installing this app as a PWA to receive notifications:\n1. Tap the Share button in Safari\n2. Select "Add to Home Screen"\n3. Tap "Add"\n4. Open the app from your home screen\n\nNote: iOS 16.4 or later is required for push notifications.');
        return;
      }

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
