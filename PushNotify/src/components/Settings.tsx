import React, { useState } from 'react';
import { Moon, Sun, Bell } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useOneSignal } from '../hooks/useOneSignal';
import { useToast } from '../hooks/useToast';
import { useFrappePostCall } from 'frappe-react-sdk';
import { useAuth } from '../context/AuthContext';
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
          <p className="text-sm text-red-500 mt-1">{error}</p>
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
  const { addToast } = useToast();
  const [isUpdatingTheme, setIsUpdatingTheme] = useState(false);
  const { call: updateThemeAPI } = useFrappePostCall('pushnotify.api.theme.update');

  const handleThemeToggle = async () => {
    const newTheme = theme === 'dark' ? 'Light' : 'Dark';
    setIsUpdatingTheme(true);

    try {
      const result = await updateThemeAPI({
        user: userEmail,
        theme: newTheme
      });

      // Update local theme state
      updateTheme(newTheme.toLowerCase() as Theme);
      addToast('Theme updated successfully');
    } catch (error) {
      addToast('Failed to update theme. Please try again.');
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
