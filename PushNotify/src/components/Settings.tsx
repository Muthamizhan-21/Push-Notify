import React, { useState } from 'react';
import { Moon, Sun, Bell } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useOneSignal } from '../hooks/useOneSignal';
import { useAuth } from '../context/AuthContext';
import { frappePost } from '../utils/api';
import type { Theme } from '../types';

function NotificationSettings() {
  const { isSubscribed, isLoading, error, subscribe } = useOneSignal();

  return (
    <div className="flex items-center justify-between">
      <div>
        <h3 className="font-semibold text-gray-900 dark:text-white">Notifications</h3>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          {isSubscribed ? 'Push notifications are enabled' : 'Enable push notifications'}
        </p>
        {error && (
          <p className="text-sm text-red-500 mt-1 whitespace-pre-wrap max-w-xs">{error}</p>
        )}
        {/iPhone|iPad|iPod/i.test(navigator.userAgent) && /Safari/i.test(navigator.userAgent) && !/Chrome/i.test(navigator.userAgent) && !isSubscribed && (
          <p className="text-xs text-amber-500 mt-1">
            iOS users (16.4+): Install this app to your home screen to enable notifications. Tap Share &gt; Add to Home Screen, then open from home screen.
          </p>
        )}
      </div>
      <button
        onClick={subscribe}
        disabled={isLoading || isSubscribed}
        className={`p-2 rounded-lg ${
          isSubscribed 
            ? 'bg-green-100 dark:bg-green-900' 
            : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
        } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <Bell className={`w-6 h-6 ${
          isSubscribed 
            ? 'text-green-600 dark:text-green-400' 
            : 'text-gray-600 dark:text-gray-300'
        }`} />
      </button>
    </div>
  );
}

export function Settings() {
  const { theme, updateTheme } = useTheme();
  const { userEmail } = useAuth();
  const [isUpdatingTheme, setIsUpdatingTheme] = useState(false);
  const [themeUpdateError, setThemeUpdateError] = useState<string | null>(null);

  const handleThemeToggle = async () => {
    const newTheme = theme === 'dark' ? 'Light' : 'Dark';
    setIsUpdatingTheme(true);
    setThemeUpdateError(null);

    try {
      await frappePost('pushnotify.api.theme.update', {
        user: userEmail,
        theme: newTheme
      });

      // Update local theme state
      updateTheme(newTheme.toLowerCase() as Theme);
      window.location.reload();
    } catch (error) {
      setThemeUpdateError('Failed to update theme');
      console.error('Theme update error:', error);
    } finally {
      setIsUpdatingTheme(false);
    }
  };

  return (
    <div className="flex-1 overflow-auto px-4 py-4">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Settings</h2>
      
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">Theme</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Switch between dark and light mode
            </p>
            {themeUpdateError && (
              <p className="text-sm text-red-500 mt-1">{themeUpdateError}</p>
            )}
          </div>
          <button
            onClick={handleThemeToggle}
            disabled={isUpdatingTheme}
            className={`p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 ${
              isUpdatingTheme ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {theme === 'dark' ? (
              <Sun className="w-6 h-6 text-gray-600 dark:text-gray-300" />
            ) : (
              <Moon className="w-6 h-6 text-gray-600 dark:text-gray-300" />
            )}
          </button>
        </div>

        {/* Notifications Section */}
        <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
          <NotificationSettings />
        </div>
      </div>
    </div>
  );
}
